import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslocoScope, TranslocoService } from '@jsverse/transloco';
import { Appointment } from '../../../../api/appointments-api';
import { CurrentUser } from '../../../../api/auth-api';
import { ALL_APPOINTMENT_PERMISSIONS, APPOINTMENTS_URL, appointment, grantsIn } from '../../../../testing/appointments-testing';
import { flushProblem, provideAuthTesting, signIn, Stub } from '../../../../testing/auth-testing';
import { installDialogPolyfill } from '../../../../testing/dialog-polyfill';
import { toastKeys } from '../../../../testing/toast-testing';
import { appointmentsArabic as aar } from '../../../../testing/transloco-testing';
import { LANGUAGE_STORAGE_KEY } from '../../../core/i18n/language';
import { LanguageService } from '../../../core/i18n/language.service';
import { AppointmentDetail } from './appointment-detail';

const ROUTES: Routes = [
  { path: 'appointments/:reference', component: AppointmentDetail },
  { path: '**', component: Stub },
];

const NOW = new Date('2026-07-01T21:30:00Z'); // 00:30 on 2 July in Cairo
// 23:50 on 1 July in Cairo: the day view to go back to is 1 July, although it is 2 July in Cairo now.
const LATE = appointment('A7K2M9', '2026-07-01T20:50:00Z');
const FUTURE = appointment('B3C4D5', '2026-07-02T07:00:00Z');

describe('AppointmentDetail (D67)', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const root = () => harness.fixture.nativeElement as HTMLElement;
  const one = <T extends Element>(selector: string) => root().querySelector<T>(selector);
  const text = (selector: string) => one(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const dialog = () => one<HTMLDialogElement>('dialog')!;
  const dialogButtons = () => [...dialog().querySelectorAll<HTMLButtonElement>(':scope > div:last-of-type button')];

  async function settle(): Promise<void> {
    for (let turn = 0; turn < 3; turn++) {
      harness.detectChanges();
      await Promise.resolve();
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
    harness.detectChanges();
  }

  async function navigate(reference: string, user: Partial<CurrentUser> = grantsIn([1], ALL_APPOINTMENT_PERMISSIONS)): Promise<void> {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ar');
    await signIn(['patients.read'], 'token-1', user);
    await TestBed.inject(LanguageService).load();
    await TestBed.inject(TranslocoService).load('appointments/ar');
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/appointments/${reference}`);
    await settle();
  }

  async function open(record: Appointment, user?: Partial<CurrentUser>): Promise<void> {
    await navigate(record.bookingReference.toLowerCase(), user);
    http.expectOne(`${APPOINTMENTS_URL}/${record.bookingReference}`).flush(record);
    await settle();
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    installDialogPolyfill();
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [...provideAuthTesting(ROUTES), provideTranslocoScope('appointments')] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    http.verify();
  });

  it('shows the reference, date and time, doctor, clinic, patient and status; Back goes to that Cairo day', async () => {
    await open(LATE);

    expect(text('h2')).toContain('A7K2M9');
    expect(text('#appointment-doctor')).toBe('أحمد علي');
    expect(text('#appointment-clinic')).toBe('عيادة النيل');
    expect(text('#appointment-patient')).toContain('سارة محمود');
    expect(text('#appointment-patient')).toContain('010 1234 5678');
    expect(text('#appointment-status')).toBe(aar.status.booked);
    expect(one<HTMLAnchorElement>('a')!.getAttribute('href')).toBe('/appointments?clinic=1&date=2026-07-01');
  });

  it('a deleted doctor or patient is marked; without patients.read there is no patient row', async () => {
    await open(
      appointment('A7K2M9', '2026-07-02T07:00:00Z', {
        doctor: { id: 7, nameAr: 'أحمد علي', nameEn: 'Ahmed Ali', isDeleted: true },
        patient: { id: 3, name: null, phone: null, isDeleted: true },
      }),
    );

    expect(text('#appointment-doctor .doctor-deleted')).toBe(aar.deleted);
    expect(one('#appointment-patient')).toBeNull();
  });

  it('a malformed reference is "not found" without a request', async () => {
    await navigate('A7K2M0');

    expect(text('#appointment-not-found')).toBe(aar.not_found.reference);
  });

  it('an unknown reference (404) is "not found"; another clinic\'s (403) is "not allowed"', async () => {
    await navigate('ZZZZZZ');
    flushProblem(http.expectOne(`${APPOINTMENTS_URL}/ZZZZZZ`), 404, 'error.appointment.not_found');
    await settle();
    expect(text('#appointment-not-found')).toBe(aar.not_found.reference);

    await harness.navigateByUrl('/appointments/YYYYYY');
    await settle();
    flushProblem(http.expectOne(`${APPOINTMENTS_URL}/YYYYYY`), 403, 'error.auth.forbidden');
    await settle();
    expect(text('#appointment-forbidden')).toBe(aar.detail.forbidden);
  });

  it('the same actions as the day view, by permission and state', async () => {
    await open(FUTURE, grantsIn([1], ['appointments.read', 'appointments.reschedule']));

    expect(one('.row-reschedule')!.getAttribute('href')).toBe('/appointments/B3C4D5/reschedule');
    expect(one('.row-cancel')).toBeNull();
    expect(one('.row-complete')).toBeNull();
  });

  it('Cancel confirms, sends the row version, toasts and shows the new status', async () => {
    await open(FUTURE);

    one<HTMLButtonElement>('.row-cancel')!.click();
    await settle();
    expect(dialog().open).toBe(true);
    dialogButtons()[1].click();
    await settle();
    const sent = http.expectOne({ method: 'POST', url: `${APPOINTMENTS_URL}/B3C4D5/cancel` });
    expect(sent.request.body).toEqual({ rowVersion: FUTURE.rowVersion });
    sent.flush({ ...FUTURE, status: 'cancelled' });
    await settle();

    expect(dialog().open).toBe(false);
    expect(toastKeys()).toContain('appointments.flash.cancelled');
    expect(text('#appointment-status')).toBe(aar.status.cancelled);
    expect(one('.row-cancel')).toBeNull();
  });

  it('closing the dialog after a refusal reads the appointment again', async () => {
    await open(FUTURE);

    one<HTMLButtonElement>('.row-cancel')!.click();
    await settle();
    dialogButtons()[1].click();
    await settle();
    flushProblem(http.expectOne({ method: 'POST', url: `${APPOINTMENTS_URL}/B3C4D5/cancel` }), 409, 'error.concurrency.conflict');
    await settle();
    dialogButtons()[0].click();
    await settle();

    http.expectOne(`${APPOINTMENTS_URL}/B3C4D5`).flush({ ...FUTURE, status: 'cancelled' });
    await settle();
    expect(text('#appointment-status')).toBe(aar.status.cancelled);
  });
});
