import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { catchError, debounceTime, firstValueFrom, map, of, Subject } from 'rxjs';
import { AppointmentsApi, Slot } from '../../../../api/appointments-api';
import { DoctorsApi } from '../../../../api/doctors-api';
import { PatientsApi } from '../../../../api/patients-api';
import { ApiError, parseApiError } from '../../../core/auth/api-error';
import { ErrorMessageService } from '../../../core/auth/error-message.service';
import { ClinicPermissions, Permissions } from '../../../core/auth/permissions';
import { SessionService } from '../../../core/auth/session.service';
import { cairoDateOf, isIsoDate } from '../../../core/format/cairo-date';
import { IntlPipe } from '../../../core/format/intl.pipe';
import { PhonePipe } from '../../../core/format/phone.pipe';
import { LanguageService } from '../../../core/i18n/language.service';
import { ToastService } from '../../../core/ui/toast.service';
import { Action } from '../../../shared/ui/action';
import { byUiName, uiName } from '../../doctors/doctor-view';
import { clinicsWith } from '../appointment-view';
import { OverlapPanel, OverlapWarning } from '../overlap-panel/overlap-panel';

/** The booking page's state in the URL (D67): every step but the slot. */
interface BookState {
  clinic: string;
  doctor: string;
  date: string;
  patient: string;
}

/** The most doctors the doctor select lists, and the patients a search shows (D62, D67). */
const DOCTOR_LIMIT = 100;
export const PATIENT_RESULTS = 20;
const SEARCH_DEBOUNCE_MS = 300;

const OVERLAP_KEY = 'error.appointment.patient_overlap';
/** 409 and 422 keys about the chosen time: shown at the slot step, and the free slots are read again. */
const SLOT_KEYS = new Set([
  'error.appointment.slot_taken',
  'error.appointment.in_past',
  'error.appointment.too_far_ahead',
  'error.appointment.on_leave',
  'error.appointment.off_grid',
]);
const DOCTOR_KEYS = new Set(['error.appointment.doctor_not_available', 'error.appointment.doctor_required']);
const PATIENT_KEYS = new Set(['error.appointment.patient_unavailable', 'error.appointment.patient_required']);

/**
 * Book an appointment (D66, D67): clinic (only clinics with appointments.book), the clinic's active doctors, a Cairo
 * date, that day's free slots as buttons, and a patient found by name or phone (or created through "New patient",
 * which comes back here with the patient chosen). The URL holds every step but the slot. Clearing follows real
 * dependencies only: a new clinic clears the doctor, the date and the slot; a new doctor or date clears the slot;
 * nothing clears the patient (patients belong to no clinic, D44). Needs patients.read to choose a patient.
 */
@Component({
  selector: 'cb-appointment-book',
  imports: [Action, IntlPipe, OverlapPanel, PhonePipe, RouterLink, TranslocoPipe],
  templateUrl: './appointment-book.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentBook {
  private readonly api = inject(AppointmentsApi);
  private readonly doctorsApi = inject(DoctorsApi);
  private readonly patientsApi = inject(PatientsApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly messages = inject(ErrorMessageService);
  private readonly session = inject(SessionService);
  private readonly languages = inject(LanguageService);
  private readonly toasts = inject(ToastService);
  private readonly injector = inject(Injector);

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  protected readonly today = signal(cairoDateOf());
  protected readonly canReadPatients = computed(() => this.session.can(Permissions.PatientsRead));
  protected readonly canCreatePatients = computed(() => this.session.can(Permissions.PatientsCreate));

  protected readonly clinics = computed(() =>
    clinicsWith(this.session.user()?.clinicPermissions ?? [], ClinicPermissions.AppointmentsBook, this.languages.language()),
  );

  private readonly queryParams = toSignal(this.route.queryParamMap, { requireSync: true });
  protected readonly state = computed<BookState>(
    () => {
      const params = this.queryParams();
      const clinic = params.get('clinic') ?? '';
      const doctor = params.get('doctor') ?? '';
      const date = params.get('date') ?? '';
      const patient = params.get('patient') ?? '';
      const clinics = this.clinics();
      const chosenClinic = clinics.some((c) => c.id === clinic) ? clinic : clinics.length === 1 ? clinics[0].id : '';
      return {
        clinic: chosenClinic,
        doctor: chosenClinic !== '' && /^\d{1,18}$/.test(doctor) ? doctor : '',
        date: isIsoDate(date) && date >= this.today() ? date : this.today(),
        patient: /^\d{1,18}$/.test(patient) ? patient : '',
      };
    },
    { equal: (a, b) => a.clinic === b.clinic && a.doctor === b.doctor && a.date === b.date && a.patient === b.patient },
  );

  // ---- doctors: the clinic's active ones (D67)
  // Nothing is asked for while the page cannot be used (no patients.read).
  private readonly doctorsClinic = computed(() => (this.canReadPatients() ? this.state().clinic : ''));
  private readonly doctorsResource = rxResource({
    params: () => this.doctorsClinic(),
    stream: ({ params: clinic }) =>
      clinic === ''
        ? of(null)
        : this.doctorsApi.list({ ClinicId: clinic, IsActive: true, PageSize: DOCTOR_LIMIT, SortBy: 'nameEn' }).pipe(catchError(() => of(null))),
  });
  protected readonly doctors = computed(() => {
    const language = this.languages.language();
    return byUiName(this.doctorsResource.value()?.items ?? [], language).map((d) => ({ id: String(d.id), label: uiName(d, language) }));
  });
  protected readonly doctorsIncomplete = computed(() => Number(this.doctorsResource.value()?.totalCount ?? 0) > DOCTOR_LIMIT);

  // ---- free slots of that doctor there on that date
  private readonly slotsKey = computed(() => {
    const { clinic, doctor, date } = this.state();
    return clinic === '' || doctor === '' || !this.canReadPatients() ? null : { clinic, doctor, date };
  }, { equal: (a, b) => a?.clinic === b?.clinic && a?.doctor === b?.doctor && a?.date === b?.date });
  private readonly slotsResource = rxResource({
    params: () => this.slotsKey() ?? undefined,
    stream: ({ params }) =>
      this.api.slots(params.clinic, params.doctor, params.date).pipe(
        map((answer) => ({ slots: answer.slots as Slot[] })),
        catchError((error: unknown) => of({ error: parseApiError(error) })),
      ),
  });
  protected readonly slots = computed(() => {
    const value = this.slotsResource.value();
    return value !== undefined && 'slots' in value ? value.slots : [];
  });
  protected readonly slotsErrorKey = computed(() => {
    const value = this.slotsResource.value();
    return value !== undefined && 'error' in value ? this.messages.forError(value.error) : null;
  });
  protected readonly slotsLoading = this.slotsResource.isLoading;

  /** The chosen slot: cleared whenever the clinic, the doctor or the date changes (D67). */
  protected readonly slot = linkedSignal<{ key: unknown }, Slot | null>({ source: () => ({ key: this.slotsKey() }), computation: () => null });

  // ---- patient: the chosen one (from the URL), and a search
  private readonly patientResource = rxResource({
    params: () => (this.state().patient === '' || !this.canReadPatients() ? undefined : this.state().patient),
    stream: ({ params: id }) => this.patientsApi.get(id).pipe(catchError(() => of(null))),
  });
  protected readonly patient = computed(() => (this.state().patient === '' ? null : (this.patientResource.value() ?? null)));
  protected readonly patientMissing = computed(
    () => this.state().patient !== '' && !this.patientResource.isLoading() && this.patientResource.value() === null,
  );

  protected readonly searchText = signal('');
  private readonly searchTerm = signal('');
  private readonly typed = new Subject<string>();
  private readonly searchResource = rxResource({
    params: () => (this.searchTerm() === '' ? undefined : this.searchTerm()),
    stream: ({ params: term }) =>
      this.patientsApi.list({ Search: term, PageSize: PATIENT_RESULTS }).pipe(
        map((page) => ({ items: page.items, total: Number(page.totalCount) })),
        catchError((error: unknown) => of({ error: parseApiError(error) })),
      ),
  });
  protected readonly results = computed(() => {
    const value = this.searchResource.value();
    return value !== undefined && 'items' in value ? value.items : [];
  });
  protected readonly refine = computed(() => {
    const value = this.searchResource.value();
    return value !== undefined && 'items' in value && value.total > PATIENT_RESULTS;
  });
  protected readonly noResults = computed(() => {
    const value = this.searchResource.value();
    return this.searchTerm() !== '' && value !== undefined && 'items' in value && value.items.length === 0;
  });
  protected readonly searchErrorKey = computed(() => {
    const value = this.searchResource.value();
    return value !== undefined && 'error' in value ? this.messages.forError(value.error) : null;
  });

  /** "New patient" comes back to this very page, the earlier steps kept (D67). */
  protected readonly newPatientParams = computed<Params>(() => ({ returnUrl: this.router.url }));

  // ---- submit
  protected readonly submitting = signal(false);
  protected readonly doctorErrorKey = signal<string | null>(null);
  protected readonly slotErrorKey = signal<string | null>(null);
  protected readonly patientErrorKey = signal<string | null>(null);
  protected readonly formErrorKey = signal<string | null>(null);
  protected readonly missing = signal(false);
  protected readonly overlap = signal<OverlapWarning | null>(null);

  constructor() {
    afterNextRender(() => this.heading()?.nativeElement.focus());
    this.typed.pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed()).subscribe((text) => this.searchTerm.set(text.trim()));
  }

  protected onClinic(event: Event): void {
    // A clinic has its own doctors: the doctor, the date and the slot go; the patient stays.
    this.apply({ clinic: (event.target as HTMLSelectElement).value, doctor: '', date: '' });
  }

  protected onDoctor(event: Event): void {
    // The date stays, so doctors can be compared on the same day; the slot goes (D67).
    this.apply({ doctor: (event.target as HTMLSelectElement).value });
  }

  protected onDate(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (isIsoDate(value)) {
      this.apply({ date: value });
    }
  }

  protected choose(slot: Slot): void {
    this.slot.set(slot);
    this.slotErrorKey.set(null);
    this.overlap.set(null);
  }

  protected isChosen(slot: Slot): boolean {
    return this.slot()?.startUtc === slot.startUtc;
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchText.set(value);
    if (!(event as InputEvent).isComposing) {
      this.typed.next(value);
    }
  }

  protected onSearchSubmit(event: Event): void {
    event.preventDefault();
    this.searchTerm.set(this.searchText().trim());
  }

  protected choosePatient(id: number | string): void {
    this.patientErrorKey.set(null);
    this.overlap.set(null);
    this.apply({ patient: String(id) });
  }

  protected changePatient(): void {
    this.apply({ patient: '' });
  }

  protected async book(event: Event): Promise<void> {
    event.preventDefault();
    await this.send(false);
  }

  protected async bookAnyway(): Promise<void> {
    await this.send(true);
  }

  protected cancelOverlap(): void {
    this.overlap.set(null);
  }

  private async send(confirmPatientOverlap: boolean): Promise<void> {
    const { clinic, doctor, patient } = this.state();
    const slot = this.slot();
    this.clearErrors();
    if (clinic === '' || doctor === '' || slot === null || patient === '') {
      this.missing.set(true);
      return;
    }

    this.submitting.set(true);
    try {
      const booked = await firstValueFrom(
        this.api.book(clinic, {
          doctorId: doctor,
          patientId: patient,
          startUtc: slot.startUtc,
          confirmPatientOverlap: confirmPatientOverlap || null,
        }),
      );
      this.toasts.showToast('appointments.flash.booked', { reference: booked.bookingReference });
      await this.finish(clinic, doctor, cairoDateOf(slot.startUtc));
    } catch (error: unknown) {
      this.failed(parseApiError(error));
    } finally {
      this.submitting.set(false);
    }
  }

  /** The day view of that clinic, date and doctor; a booker who may not read it gets a fresh page (D67). */
  private async finish(clinic: string, doctor: string, date: string): Promise<void> {
    if (this.session.canIn(ClinicPermissions.AppointmentsRead, clinic)) {
      await this.router.navigate(['/appointments'], { queryParams: { clinic, date, doctor } });
      return;
    }
    this.overlap.set(null);
    this.searchText.set('');
    this.searchTerm.set('');
    await this.router.navigate(['/appointments/new'], { queryParams: { clinic } });
    this.slot.set(null);
    afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector });
  }

  private failed(error: ApiError): void {
    if (error.key === OVERLAP_KEY) {
      this.overlap.set({ count: error.matchCount ?? error.overlaps.length, matches: error.overlaps });
      return;
    }
    if (error.fieldErrors['patientId'] !== undefined) {
      this.patientErrorKey.set(this.messages.keyFor(error.fieldErrors['patientId'][0]));
      return;
    }
    if (SLOT_KEYS.has(error.key)) {
      // The time is no longer free (or never was): read the free slots again.
      this.slotErrorKey.set(error.key);
      this.slot.set(null);
      this.slotsResource.reload();
    } else if (DOCTOR_KEYS.has(error.key)) {
      this.doctorErrorKey.set(error.key);
    } else if (PATIENT_KEYS.has(error.key)) {
      this.patientErrorKey.set(error.key);
    } else {
      this.formErrorKey.set(this.messages.forError(error));
    }
  }

  private clearErrors(): void {
    this.doctorErrorKey.set(null);
    this.slotErrorKey.set(null);
    this.patientErrorKey.set(null);
    this.formErrorKey.set(null);
    this.missing.set(false);
    this.overlap.set(null);
  }

  private apply(change: Partial<BookState>): void {
    const next = { ...this.state(), ...change };
    const queryParams: Params = {
      clinic: next.clinic || null,
      doctor: next.doctor || null,
      date: next.date === '' || next.date === this.today() ? null : next.date,
      patient: next.patient || null,
    };
    void this.router.navigate([], { relativeTo: this.route, queryParams, replaceUrl: true });
  }
}
