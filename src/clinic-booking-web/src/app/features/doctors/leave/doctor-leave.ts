import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, FormField, requiredError, submit, TreeValidationResult, validate, ValidationError } from '@angular/forms/signals';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { Doctor, DoctorsApi } from '../../../../api/doctors-api';
import { ApiError, parseApiError } from '../../../core/auth/api-error';
import { ErrorMessageService } from '../../../core/auth/error-message.service';
import { SessionService } from '../../../core/auth/session.service';
import { addDays, cairoDateOf, daysInRange } from '../../../core/format/cairo-date';
import { IntlPipe } from '../../../core/format/intl.pipe';
import { LanguageService } from '../../../core/i18n/language.service';
import { ToastService } from '../../../core/ui/toast.service';
import { Action } from '../../../shared/ui/action';
import { ConfirmDialog } from '../../../shared/ui/confirm-dialog';
import { managesAnyClinicOf, namesFor } from '../doctor-view';
import { DoctorsSession } from '../doctors-session';

type LoadState = 'loading' | 'ready' | 'notFound' | 'error';

/** Mirror of the API's limit on one request (D66): both ends included. */
export const MAX_LEAVE_DAYS = 60;

/** How far ahead the page lists leave: the API reads at most 366 days at once (D66). */
const LIST_DAYS = 366;

const HAS_APPOINTMENTS_KEY = 'error.doctor.leave_has_appointments';
const IN_PAST_KEY = 'error.doctor.leave_in_past';
const NOT_FOUND_KEY = 'error.doctor.leave_day_not_found';

interface LeaveFields {
  from: string;
  to: string;
}

/**
 * A doctor's leave days (D66, D67): the upcoming ones (today onwards, Cairo) with Remove, and a form that adds a
 * range of at most 60 days from today. Anyone signed in may read it; adding and removing show with
 * doctors.manage in any of the doctor's clinics (UX only: the API decides). Upcoming appointments on the new
 * days make a 409; a dialog says how many will be cancelled and confirming resends with the flag.
 */
@Component({
  selector: 'cb-doctor-leave',
  imports: [Action, ConfirmDialog, FormField, IntlPipe, RouterLink, TranslocoPipe],
  templateUrl: './doctor-leave.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DoctorLeavePage {
  private readonly api = inject(DoctorsApi);
  private readonly route = inject(ActivatedRoute);
  private readonly messages = inject(ErrorMessageService);
  private readonly memory = inject(DoctorsSession);
  private readonly session = inject(SessionService);
  private readonly languages = inject(LanguageService);
  private readonly toasts = inject(ToastService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listQuery = this.memory.lastQuery;

  protected readonly loadState = signal<LoadState>('loading');
  protected readonly loadErrorKey = signal<string | null>(null);
  protected readonly doctor = signal<Doctor | null>(null);
  protected readonly days = signal<readonly string[]>([]);
  /** Leave days are read by weekday too ("Thursday 2 July 2026"). */
  protected readonly withWeekday: Intl.DateTimeFormatOptions = { weekday: 'long' };

  protected readonly names = computed(() => {
    const doctor = this.doctor();
    return doctor === null ? null : namesFor(doctor.nameAr, doctor.nameEn, this.languages.language());
  });

  /** doctors.manage in any of the doctor's clinics, active or not (D66). UX only. */
  protected readonly canManage = computed(() => managesAnyClinicOf(this.session, this.doctor()?.clinics ?? []));

  protected readonly today = signal(cairoDateOf());
  protected readonly model = signal<LeaveFields>({ from: '', to: '' });
  protected readonly leaveForm = form(this.model, (path) => {
    validate(path.from, ({ value }) => {
      if (value() === '') return requiredError({ message: 'error.doctor.leave_from_required' });
      return value() < this.today() ? { kind: 'min', message: IN_PAST_KEY } : undefined;
    });
    validate(path.to, ({ value, valueOf }) => {
      const to = value();
      const from = valueOf(path.from);
      if (to === '') return requiredError({ message: 'error.doctor.leave_to_required' });
      if (from === '') return undefined;
      if (to < from) return { kind: 'range', message: 'error.doctor.leave_range_invalid' };
      return daysInRange(from, to) > MAX_LEAVE_DAYS ? { kind: 'range', message: 'error.doctor.leave_range_too_long' } : undefined;
    });
  });
  /** The latest "to" the picker offers: 60 days from the chosen "from". */
  protected readonly maxTo = computed(() => {
    const from = this.model().from;
    return from === '' ? null : addDays(from, MAX_LEAVE_DAYS - 1);
  });
  protected readonly formErrorKey = signal<string | null>(null);

  /** The 409's count (D66): the dialog asks before cancelling them. */
  protected readonly cancelCount = signal<number | null>(null);
  protected readonly confirming = signal(false);
  protected readonly confirmErrorKey = signal<string | null>(null);

  protected readonly removing = signal<string | null>(null);
  protected readonly rowErrors = signal<Record<string, string>>({});

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  constructor() {
    afterNextRender(() => this.heading()?.nativeElement.focus());

    if (/^\d+$/.test(this.id)) {
      this.load();
    } else {
      this.loadState.set('notFound');
    }
  }

  protected load(): void {
    this.loadState.set('loading');
    this.today.set(cairoDateOf());
    this.api
      .get(this.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (doctor) => {
          this.doctor.set(doctor);
          this.reloadDays()
            .then(() => this.loadState.set('ready'))
            .catch((error: unknown) => this.loadFailed(parseApiError(error)));
        },
        error: (error: unknown) => this.loadFailed(parseApiError(error)),
      });
  }

  protected messageKey(message: string | undefined): string {
    return this.messages.keyFor(message ?? '');
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.formErrorKey.set(null);
    this.today.set(cairoDateOf());
    await submit(this.leaveForm, {
      action: () => this.add(false),
      onInvalid: () => {
        const first = this.leaveForm.from().invalid() ? 'from' : 'to';
        this.leaveForm[first]().focusBoundControl();
      },
    });
  }

  /** The dialog's confirmation: the same range, with the cancellations accepted (D66). */
  protected async confirmCancel(): Promise<void> {
    this.confirming.set(true);
    this.confirmErrorKey.set(null);
    try {
      const failure = await this.send(true);
      if (failure !== null) {
        this.confirmErrorKey.set(this.messages.forError(failure));
      }
    } finally {
      this.confirming.set(false);
    }
  }

  protected closeConfirm(): void {
    if (!this.confirming()) {
      this.cancelCount.set(null);
      this.confirmErrorKey.set(null);
    }
  }

  protected async remove(date: string): Promise<void> {
    this.removing.set(date);
    this.rowErrors.update((errors) => Object.fromEntries(Object.entries(errors).filter(([day]) => day !== date)));
    try {
      await firstValueFrom(this.api.removeLeaveDay(this.id, date));
      this.toasts.showToast('doctors.flash.leave_removed');
    } catch (error: unknown) {
      const failure = parseApiError(error);
      if (failure.key === NOT_FOUND_KEY) {
        // Already removed elsewhere: the outcome is what the user wanted.
        this.toasts.showToast('doctors.flash.leave_removed');
      } else {
        this.rowErrors.update((errors) => ({ ...errors, [date]: this.messages.forError(failure) }));
        return;
      }
    } finally {
      this.removing.set(null);
    }
    await this.refresh();
  }

  private async add(confirmCancelAppointments: boolean): Promise<TreeValidationResult> {
    const failure = await this.send(confirmCancelAppointments);
    return failure === null ? undefined : this.placeFailure(failure);
  }

  /** Sends the range; null on success (toast, list reloaded, form cleared), the failure otherwise. */
  private async send(confirmCancelAppointments: boolean): Promise<ApiError | null> {
    const { from, to } = this.model();
    try {
      await firstValueFrom(this.api.addLeaveDays(this.id, { from, to, confirmCancelAppointments: confirmCancelAppointments || null }));
    } catch (error: unknown) {
      return parseApiError(error);
    }

    this.cancelCount.set(null);
    this.toasts.showToast('doctors.flash.leave_added');
    this.model.set({ from: '', to: '' });
    this.leaveForm().reset();
    await this.refresh();
    return null;
  }

  private placeFailure(error: ApiError): TreeValidationResult {
    if (error.key === HAS_APPOINTMENTS_KEY && error.appointmentCount !== null) {
      this.cancelCount.set(error.appointmentCount);
      return undefined;
    }

    const errors: ValidationError.WithFieldTree[] = [];
    for (const [name, keys] of Object.entries(error.fieldErrors)) {
      if (name === 'from' || name === 'to') {
        keys.forEach((message) => errors.push({ fieldTree: this.leaveForm[name], kind: 'server', message }));
      }
    }
    if (errors.length === 0 && error.key === IN_PAST_KEY) {
      errors.push({ fieldTree: this.leaveForm.from, kind: 'server', message: error.key });
    }
    if (errors.length === 0) {
      this.formErrorKey.set(this.messages.forError(error));
    }
    return errors;
  }

  private async refresh(): Promise<void> {
    try {
      await this.reloadDays();
    } catch (error: unknown) {
      this.formErrorKey.set(this.messages.forError(parseApiError(error)));
    }
    afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector });
  }

  private async reloadDays(): Promise<void> {
    const today = cairoDateOf();
    this.today.set(today);
    const leave = await firstValueFrom(this.api.listLeaveDays(this.id, today, addDays(today, LIST_DAYS - 1)));
    this.days.set(leave.dates);
  }

  private loadFailed(failure: ApiError): void {
    this.loadErrorKey.set(this.messages.forError(failure));
    this.loadState.set(failure.status === 404 ? 'notFound' : 'error');
  }
}
