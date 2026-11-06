import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Appointment, AppointmentsApi, StatusAction } from '../../../../api/appointments-api';
import { parseApiError } from '../../../core/auth/api-error';
import { ErrorMessageService } from '../../../core/auth/error-message.service';
import { SessionService } from '../../../core/auth/session.service';
import { cairoDateOf } from '../../../core/format/cairo-date';
import { IntlPipe } from '../../../core/format/intl.pipe';
import { PhonePipe } from '../../../core/format/phone.pipe';
import { LanguageService } from '../../../core/i18n/language.service';
import { Action } from '../../../shared/ui/action';
import { namesFor } from '../../doctors/doctor-view';
import { actionsFor, normalizeReference, statusKey } from '../appointment-view';
import { AppointmentStatusDialog } from '../status-dialog/status-dialog';

type LoadState = 'loading' | 'ready' | 'notFound' | 'forbidden' | 'error';

/**
 * One appointment by its reference (D66, D67): reference, date and time, doctor, clinic, patient (when sent) and
 * status, with the same actions as the day view. Loading needs appointments.read in its clinic: 404 is "not
 * found", 403 "not allowed".
 */
@Component({
  selector: 'cb-appointment-detail',
  imports: [Action, AppointmentStatusDialog, IntlPipe, PhonePipe, RouterLink, TranslocoPipe],
  templateUrl: './appointment-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentDetail {
  private readonly api = inject(AppointmentsApi);
  private readonly route = inject(ActivatedRoute);
  private readonly messages = inject(ErrorMessageService);
  private readonly session = inject(SessionService);
  private readonly languages = inject(LanguageService);
  private readonly destroyRef = inject(DestroyRef);

  private reference: string | null = null;

  protected readonly loadState = signal<LoadState>('loading');
  protected readonly loadErrorKey = signal<string | null>(null);
  protected readonly appointment = signal<Appointment | null>(null);
  protected readonly pending = signal<StatusAction | null>(null);

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  protected readonly view = computed(() => {
    const appointment = this.appointment();
    if (appointment === null) return null;
    const language = this.languages.language();
    return {
      doctor: namesFor(appointment.doctor.nameAr, appointment.doctor.nameEn, language),
      clinic: namesFor(appointment.clinic.nameAr, appointment.clinic.nameEn, language),
      statusKey: statusKey(appointment.status),
      actions: actionsFor(this.session, appointment),
    };
  });

  /** Back to the day of this appointment in its clinic. */
  protected readonly dayParams = computed<Params>(() => {
    const appointment = this.appointment();
    return appointment === null ? {} : { clinic: String(appointment.clinic.id), date: cairoDateOf(appointment.startUtc) };
  });

  constructor() {
    afterNextRender(() => this.heading()?.nativeElement.focus());

    // The page is reused when only the reference changes (another appointment opened from here).
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.reference = normalizeReference(params.get('reference') ?? '');
      this.appointment.set(null);
      this.pending.set(null);
      if (this.reference === null) {
        this.loadState.set('notFound');
      } else {
        this.load();
      }
    });
  }

  protected load(): void {
    this.loadState.set('loading');
    this.api
      .get(this.reference as string)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (appointment) => {
          this.appointment.set(appointment);
          this.loadState.set('ready');
        },
        error: (error: unknown) => {
          const failure = parseApiError(error);
          this.loadErrorKey.set(this.messages.forError(failure));
          this.loadState.set(failure.status === 404 ? 'notFound' : failure.status === 403 ? 'forbidden' : 'error');
        },
      });
  }

  protected ask(action: StatusAction): void {
    this.pending.set(action);
  }

  protected done(updated: Appointment): void {
    this.pending.set(null);
    this.appointment.set(updated);
  }

  /** Closed without a change (or after a refusal): read it again, a newer version may exist. */
  protected closed(): void {
    this.pending.set(null);
    this.load();
  }
}
