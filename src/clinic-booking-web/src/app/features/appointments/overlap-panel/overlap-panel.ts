import { afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, Injector, input, output, viewChild } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { OverlapMatch } from '../../../core/auth/api-error';
import { IntlPipe } from '../../../core/format/intl.pipe';
import { LanguageService } from '../../../core/i18n/language.service';
import { uiName } from '../../doctors/doctor-view';

/** The patient-overlap warning of the last attempt (D41, D66). */
export interface OverlapWarning {
  count: number;
  matches: OverlapMatch[];
}

/**
 * The patient-overlap panel (D67), the D63 pattern: a focused alert listing the patient's overlapping appointments
 * (date and time, doctor, clinic) or, for a caller who may not read them, only their count, with "Book anyway"
 * (the caller resends with confirmPatientOverlap) and "Cancel".
 */
@Component({
  selector: 'cb-overlap-panel',
  imports: [IntlPipe, TranslocoPipe],
  templateUrl: './overlap-panel.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverlapPanel {
  private readonly languages = inject(LanguageService);
  private readonly injector = inject(Injector);

  readonly warning = input.required<OverlapWarning>();
  readonly busy = input(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  protected readonly rows = computed(() => {
    const language = this.languages.language();
    return this.warning().matches.map((match) => ({
      ...match,
      doctorName: uiName(match.doctor, language),
      clinicName: uiName(match.clinic, language),
    }));
  });

  /** Overlaps the server did not list (it lists five at most, and only in clinics the caller may read). */
  protected readonly more = computed(() => Math.max(0, this.warning().count - this.warning().matches.length));

  constructor() {
    afterNextRender(() => this.panel().nativeElement.focus(), { injector: this.injector });
  }
}
