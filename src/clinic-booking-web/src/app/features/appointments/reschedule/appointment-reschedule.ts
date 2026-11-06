import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { catchError, firstValueFrom, map, of } from 'rxjs';
import { Appointment, AppointmentsApi, Slot } from '../../../../api/appointments-api';
import { ApiError, parseApiError } from '../../../core/auth/api-error';
import { ErrorMessageService } from '../../../core/auth/error-message.service';
import { cairoDateOf, isIsoDate } from '../../../core/format/cairo-date';
import { IntlPipe } from '../../../core/format/intl.pipe';
import { LanguageService } from '../../../core/i18n/language.service';
import { ToastService } from '../../../core/ui/toast.service';
import { Action } from '../../../shared/ui/action';
import { namesFor } from '../../doctors/doctor-view';
import { normalizeReference } from '../appointment-view';
import { OverlapPanel, OverlapWarning } from '../overlap-panel/overlap-panel';

type LoadState = 'loading' | 'ready' | 'notFound' | 'forbidden' | 'error';

const CONFLICT_KEY = 'error.concurrency.conflict';
const OVERLAP_KEY = 'error.appointment.patient_overlap';
/** Keys about the chosen time: shown at the slots, which are read again. */
const SLOT_KEYS = new Set([
  'error.appointment.slot_taken',
  'error.appointment.in_past',
  'error.appointment.too_far_ahead',
  'error.appointment.on_leave',
  'error.appointment.off_grid',
]);

/**
 * Reschedule (D66, D67): the current time, a date and that day's free slots of the same doctor and clinic, the
 * patient-overlap panel, and the row version with the D53 conflict flow (Save stays disabled until Reload, which
 * keeps the chosen date and slot). Success: a toast and the day view of the new date.
 */
@Component({
  selector: 'cb-appointment-reschedule',
  imports: [Action, IntlPipe, OverlapPanel, RouterLink, TranslocoPipe],
  templateUrl: './appointment-reschedule.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentReschedule {
  private readonly api = inject(AppointmentsApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly messages = inject(ErrorMessageService);
  private readonly languages = inject(LanguageService);
  private readonly toasts = inject(ToastService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly reference = normalizeReference(this.route.snapshot.paramMap.get('reference') ?? '');

  protected readonly loadState = signal<LoadState>('loading');
  protected readonly loadErrorKey = signal<string | null>(null);
  protected readonly appointment = signal<Appointment | null>(null);

  protected readonly names = computed(() => {
    const appointment = this.appointment();
    if (appointment === null) return null;
    const language = this.languages.language();
    return {
      doctor: namesFor(appointment.doctor.nameAr, appointment.doctor.nameEn, language).primary,
      clinic: namesFor(appointment.clinic.nameAr, appointment.clinic.nameEn, language).primary,
    };
  });

  /** Only a booked appointment that has not started can move (D66); the API decides with its clock. */
  protected readonly movable = computed(() => {
    const appointment = this.appointment();
    return appointment !== null && appointment.status === 'booked' && Date.parse(appointment.startUtc) > Date.now();
  });

  protected readonly today = signal(cairoDateOf());
  protected readonly date = signal('');

  private readonly slotsKey = computed(() => {
    const appointment = this.appointment();
    return appointment === null || this.date() === '' || !this.movable()
      ? null
      : { clinic: String(appointment.clinic.id), doctor: String(appointment.doctor.id), date: this.date() };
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
  protected readonly slot = linkedSignal<{ date: string }, Slot | null>({ source: () => ({ date: this.date() }), computation: () => null });

  protected readonly saving = signal(false);
  protected readonly conflict = signal(false);
  protected readonly reloading = signal(false);
  protected readonly slotErrorKey = signal<string | null>(null);
  protected readonly formErrorKey = signal<string | null>(null);
  protected readonly missing = signal(false);
  protected readonly overlap = signal<OverlapWarning | null>(null);

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly banner = viewChild<ElementRef<HTMLElement>>('banner');

  constructor() {
    afterNextRender(() => this.heading()?.nativeElement.focus());
    if (this.reference === null) {
      this.loadState.set('notFound');
    } else {
      this.load();
    }
  }

  protected load(): void {
    this.loadState.set('loading');
    this.api
      .get(this.reference as string)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (appointment) => {
          this.appointment.set(appointment);
          const current = cairoDateOf(appointment.startUtc);
          this.date.set(current < this.today() ? this.today() : current);
          this.loadState.set('ready');
        },
        error: (error: unknown) => {
          const failure = parseApiError(error);
          this.loadErrorKey.set(this.messages.forError(failure));
          this.loadState.set(failure.status === 404 ? 'notFound' : failure.status === 403 ? 'forbidden' : 'error');
        },
      });
  }

  protected onDate(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (isIsoDate(value)) {
      this.date.set(value);
      this.slotErrorKey.set(null);
      this.overlap.set(null);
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

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    await this.send(false);
  }

  protected async saveAnyway(): Promise<void> {
    await this.send(true);
  }

  protected cancelOverlap(): void {
    this.overlap.set(null);
  }

  /** D53: the latest version and row version; the chosen date and slot are kept. */
  protected reload(): void {
    this.reloading.set(true);
    this.api
      .get(this.reference as string)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (appointment) => {
          this.appointment.set(appointment);
          this.conflict.set(false);
          this.reloading.set(false);
        },
        error: (error: unknown) => {
          this.reloading.set(false);
          const failure = parseApiError(error);
          if (failure.status === 404) {
            this.loadState.set('notFound');
          } else {
            this.formErrorKey.set(this.messages.forError(failure));
          }
        },
      });
  }

  private async send(confirmPatientOverlap: boolean): Promise<void> {
    const appointment = this.appointment();
    const slot = this.slot();
    this.slotErrorKey.set(null);
    this.formErrorKey.set(null);
    this.missing.set(false);
    this.overlap.set(null);
    if (appointment === null || slot === null) {
      this.missing.set(true);
      return;
    }

    this.saving.set(true);
    try {
      await firstValueFrom(
        this.api.reschedule(appointment.bookingReference, {
          startUtc: slot.startUtc,
          rowVersion: appointment.rowVersion,
          confirmPatientOverlap: confirmPatientOverlap || null,
        }),
      );
      this.toasts.showToast('appointments.flash.rescheduled');
      await this.router.navigate(['/appointments'], {
        queryParams: { clinic: String(appointment.clinic.id), date: cairoDateOf(slot.startUtc) },
      });
    } catch (error: unknown) {
      this.failed(parseApiError(error));
    } finally {
      this.saving.set(false);
    }
  }

  private failed(error: ApiError): void {
    if (error.key === OVERLAP_KEY) {
      this.overlap.set({ count: error.matchCount ?? error.overlaps.length, matches: error.overlaps });
    } else if (error.key === CONFLICT_KEY) {
      this.conflict.set(true);
      afterNextRender(() => this.banner()?.nativeElement.focus(), { injector: this.injector });
    } else if (SLOT_KEYS.has(error.key)) {
      this.slotErrorKey.set(error.key);
      this.slot.set(null);
      this.slotsResource.reload();
    } else if (error.status === 404) {
      this.loadState.set('notFound');
    } else {
      this.formErrorKey.set(this.messages.forError(error));
    }
  }
}
