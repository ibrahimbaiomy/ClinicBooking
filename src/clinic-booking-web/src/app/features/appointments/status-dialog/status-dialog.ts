import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { Appointment, AppointmentsApi, StatusAction } from '../../../../api/appointments-api';
import { parseApiError } from '../../../core/auth/api-error';
import { ErrorMessageService } from '../../../core/auth/error-message.service';
import { IntlPipe } from '../../../core/format/intl.pipe';
import { LanguageService } from '../../../core/i18n/language.service';
import { ToastService } from '../../../core/ui/toast.service';
import { ActionKind } from '../../../shared/ui/action';
import { ConfirmDialog } from '../../../shared/ui/confirm-dialog';
import { IconName } from '../../../shared/ui/icons';
import { uiName } from '../../doctors/doctor-view';

/** How each action's confirm button looks (D65, D67). */
const BUTTONS: Readonly<Record<StatusAction, { kind: ActionKind; icon: IconName }>> = {
  cancel: { kind: 'danger', icon: 'x-circle' },
  complete: { kind: 'save-new', icon: 'check-circle' },
  'no-show': { kind: 'danger', icon: 'person-x' },
};

/**
 * Confirms Cancel, Completed or No-show for one appointment (D66, D67) and sends it with the row version. On
 * success: a toast and `done` with the updated appointment. A 409 conflict or a 422 state error stays in the
 * dialog, translated; the caller refreshes after closing.
 */
@Component({
  selector: 'cb-appointment-status-dialog',
  imports: [ConfirmDialog, IntlPipe, TranslocoPipe],
  templateUrl: './status-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentStatusDialog {
  private readonly api = inject(AppointmentsApi);
  private readonly messages = inject(ErrorMessageService);
  private readonly toasts = inject(ToastService);
  private readonly languages = inject(LanguageService);

  readonly appointment = input<Appointment | null>(null);
  readonly action = input<StatusAction | null>(null);

  readonly done = output<Appointment>();
  readonly closed = output<void>();

  protected readonly busy = signal(false);
  protected readonly errorKey = signal<string | null>(null);

  protected readonly open = computed(() => this.appointment() !== null && this.action() !== null);
  protected readonly button = computed(() => BUTTONS[this.action() ?? 'cancel']);
  protected readonly doctorName = computed(() => {
    const appointment = this.appointment();
    return appointment === null ? '' : uiName(appointment.doctor, this.languages.language());
  });

  protected close(): void {
    if (!this.busy()) {
      this.errorKey.set(null);
      this.closed.emit();
    }
  }

  protected async confirm(): Promise<void> {
    const appointment = this.appointment();
    const action = this.action();
    if (appointment === null || action === null) return;

    this.busy.set(true);
    this.errorKey.set(null);
    try {
      const updated = await firstValueFrom(this.api.changeStatus(appointment.bookingReference, action, appointment.rowVersion));
      if (action === 'cancel') this.toasts.showToast('appointments.flash.cancelled');
      else if (action === 'complete') this.toasts.showToast('appointments.flash.completed');
      else this.toasts.showToast('appointments.flash.no_show');
      this.done.emit(updated);
    } catch (error: unknown) {
      this.errorKey.set(this.messages.forError(parseApiError(error)));
    } finally {
      this.busy.set(false);
    }
  }
}
