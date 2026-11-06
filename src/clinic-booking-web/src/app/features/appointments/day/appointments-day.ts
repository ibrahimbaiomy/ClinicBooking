import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { catchError, map, of } from 'rxjs';
import { Appointment, AppointmentsApi, StatusAction } from '../../../../api/appointments-api';
import { DoctorsApi } from '../../../../api/doctors-api';
import { ApiError, parseApiError } from '../../../core/auth/api-error';
import { ErrorMessageService } from '../../../core/auth/error-message.service';
import { ClinicPermissions } from '../../../core/auth/permissions';
import { SessionService } from '../../../core/auth/session.service';
import { addDays, cairoDateOf, isIsoDate } from '../../../core/format/cairo-date';
import { IntlPipe } from '../../../core/format/intl.pipe';
import { PhonePipe } from '../../../core/format/phone.pipe';
import { LanguageService } from '../../../core/i18n/language.service';
import { Action } from '../../../shared/ui/action';
import { byUiName, namesFor, NameView, uiName } from '../../doctors/doctor-view';
import { actionsFor, AppointmentActions, clinicsWith, normalizeReference, statusKey } from '../appointment-view';
import { AppointmentStatusDialog } from '../status-dialog/status-dialog';

/** The day view's state, read from the URL (D53, D67): clinic, Cairo date (today by default), optional doctor. */
export interface DayState {
  clinic: string;
  date: string;
  doctor: string;
}

/** The most doctors the doctor select lists (the API's page size limit, D62). */
const DOCTOR_LIMIT = 100;

type DayResult = { items: Appointment[] } | { error: ApiError };

interface RowView {
  appointment: Appointment;
  reference: string;
  doctor: NameView;
  doctorDeleted: boolean;
  patientName: string | null;
  patientPhone: string | null;
  patientDeleted: boolean;
  statusKey: string;
  actions: AppointmentActions;
}

interface DoctorChoice {
  id: string;
  label: string;
}

/**
 * The appointments of one clinic on one Cairo date (D66, D67), optionally one doctor, by start: no header sorting
 * and no paging (one day is small; an exception to D64). Row actions follow the permission in that clinic and the
 * appointment's state (UX only: the API decides). A reference typed in "Find by reference" opens its page.
 */
@Component({
  selector: 'cb-appointments-day',
  imports: [Action, AppointmentStatusDialog, IntlPipe, NgTemplateOutlet, PhonePipe, RouterLink, TranslocoPipe],
  templateUrl: './appointments-day.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentsDay {
  private readonly api = inject(AppointmentsApi);
  private readonly doctorsApi = inject(DoctorsApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly messages = inject(ErrorMessageService);
  private readonly session = inject(SessionService);
  private readonly languages = inject(LanguageService);

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  /** The date line reads "Thursday 2 July 2026". */
  protected readonly withWeekday: Intl.DateTimeFormatOptions = { weekday: 'long' };

  /** Today in Cairo, read when the page opens and when Today is pressed. */
  protected readonly today = signal(cairoDateOf());

  /** Every clinic selector offers only clinics where the page's permission is held (D67). */
  protected readonly clinics = computed(() =>
    clinicsWith(this.session.user()?.clinicPermissions ?? [], ClinicPermissions.AppointmentsRead, this.languages.language()),
  );
  protected readonly canBookAnywhere = computed(() => this.session.canInAny(ClinicPermissions.AppointmentsBook));

  private readonly queryParams = toSignal(this.route.queryParamMap, { requireSync: true });
  protected readonly state = computed<DayState>(
    () => {
      const params = this.queryParams();
      const clinics = this.clinics();
      const asked = params.get('clinic') ?? '';
      const date = params.get('date') ?? '';
      const doctor = params.get('doctor') ?? '';
      return {
        clinic: clinics.some((c) => c.id === asked) ? asked : (clinics[0]?.id ?? ''),
        date: isIsoDate(date) ? date : this.today(),
        doctor: /^\d{1,18}$/.test(doctor) ? doctor : '',
      };
    },
    { equal: (a, b) => a.clinic === b.clinic && a.date === b.date && a.doctor === b.doctor },
  );

  protected readonly canBookHere = computed(() => {
    const clinic = this.state().clinic;
    return clinic !== '' && this.session.canIn(ClinicPermissions.AppointmentsBook, clinic);
  });

  /** What "Book an appointment" carries over (D67). */
  protected readonly bookParams = computed<Params>(() => {
    const { clinic, date, doctor } = this.state();
    return doctor === '' ? { clinic, date } : { clinic, date, doctor };
  });

  // ---- the clinic's active doctors (D67), 100 at most with a note (D62)
  // Keyed on the clinic alone: a new date or doctor must not ask for the doctors again.
  private readonly doctorsClinic = computed(() => this.state().clinic);
  private readonly doctorsResource = rxResource({
    params: () => this.doctorsClinic(),
    stream: ({ params: clinic }) =>
      clinic === ''
        ? of(null)
        : this.doctorsApi
            .list({ ClinicId: clinic, IsActive: true, PageSize: DOCTOR_LIMIT, SortBy: 'nameEn' })
            .pipe(catchError(() => of(null))),
  });
  /** Sorted by the name in the UI language here, so a language switch needs no new request. */
  protected readonly doctors = computed<DoctorChoice[]>(() => {
    const language = this.languages.language();
    return byUiName(this.doctorsResource.value()?.items ?? [], language).map((d) => ({ id: String(d.id), label: uiName(d, language) }));
  });
  protected readonly doctorsIncomplete = computed(() => Number(this.doctorsResource.value()?.totalCount ?? 0) > DOCTOR_LIMIT);

  // ---- the day list; a newer query cancels the older one
  private readonly dayResource = rxResource({
    params: () => this.state(),
    stream: ({ params }) =>
      params.clinic === ''
        ? of<DayResult>({ items: [] })
        : this.api.day(params.clinic, params.date, params.doctor).pipe(
            map((items): DayResult => ({ items })),
            catchError((error: unknown) => of<DayResult>({ error: parseApiError(error) })),
          ),
  });
  private readonly displayed = linkedSignal<DayResult | undefined, DayResult | undefined>({
    source: this.dayResource.value,
    computation: (value, previous) => value ?? previous?.value,
  });
  protected readonly loading = this.dayResource.isLoading;

  protected readonly errorKey = computed(() => {
    const result = this.displayed();
    return result !== undefined && 'error' in result ? this.messages.forError(result.error) : null;
  });

  protected readonly rows = computed<RowView[]>(() => {
    const result = this.displayed();
    const language = this.languages.language();
    const now = Date.now();
    const items = result !== undefined && 'items' in result ? result.items : [];
    return items.map((appointment) => ({
      appointment,
      reference: appointment.bookingReference,
      doctor: namesFor(appointment.doctor.nameAr, appointment.doctor.nameEn, language).primary,
      doctorDeleted: appointment.doctor.isDeleted,
      patientName: appointment.patient.name,
      patientPhone: appointment.patient.phone,
      patientDeleted: appointment.patient.isDeleted,
      statusKey: statusKey(appointment.status),
      actions: actionsFor(this.session, appointment, now),
    }));
  });

  protected readonly view = computed<'none-readable' | 'loading' | 'error' | 'empty' | 'rows'>(() => {
    if (this.clinics().length === 0) return 'none-readable';
    if (this.displayed() === undefined) return 'loading';
    if (this.errorKey() !== null) return 'error';
    return this.rows().length === 0 ? 'empty' : 'rows';
  });

  // ---- find by reference (D67)
  protected readonly referenceText = signal('');
  protected readonly referenceNotFound = signal(false);

  // ---- Cancel, Completed, No-show
  protected readonly pending = signal<{ appointment: Appointment; action: StatusAction } | null>(null);

  constructor() {
    afterNextRender(() => this.heading()?.nativeElement.focus());
  }

  protected onClinic(event: Event): void {
    // Another clinic has other doctors: the doctor choice is cleared.
    this.apply({ clinic: (event.target as HTMLSelectElement).value, doctor: '' });
  }

  protected onDoctor(event: Event): void {
    this.apply({ doctor: (event.target as HTMLSelectElement).value });
  }

  protected onDate(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (isIsoDate(value)) {
      this.apply({ date: value });
    }
  }

  protected previousDay(): void {
    this.apply({ date: addDays(this.state().date, -1) });
  }

  protected nextDay(): void {
    this.apply({ date: addDays(this.state().date, 1) });
  }

  protected goToday(): void {
    this.today.set(cairoDateOf());
    this.apply({ date: this.today() });
  }

  protected onReferenceInput(event: Event): void {
    this.referenceText.set((event.target as HTMLInputElement).value);
    this.referenceNotFound.set(false);
  }

  protected async findReference(event: Event): Promise<void> {
    event.preventDefault();
    const reference = normalizeReference(this.referenceText());
    if (reference === null) {
      this.referenceNotFound.set(true);
      return;
    }
    await this.router.navigate(['/appointments', reference]);
  }

  protected ask(appointment: Appointment, action: StatusAction): void {
    this.pending.set({ appointment, action });
  }

  /** After a change, or after a refusal (a newer version may exist), the day is read again. */
  protected closeDialog(): void {
    this.pending.set(null);
    this.dayResource.reload();
  }

  protected retry(): void {
    this.dayResource.reload();
  }

  private apply(change: Partial<DayState>): void {
    const next = { ...this.state(), ...change };
    const queryParams: Params = { clinic: next.clinic || null, date: next.date, doctor: next.doctor || null };
    void this.router.navigate([], { relativeTo: this.route, queryParams });
  }
}
