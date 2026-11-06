import { HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslocoScope, TranslocoService } from '@jsverse/transloco';
import { Appointment, Slot } from '../../../../api/appointments-api';
import { ALL_APPOINTMENT_PERMISSIONS, APPOINTMENTS_URL, appointment, grantsIn } from '../../../../testing/appointments-testing';
import { flushProblem, provideAuthTesting, signIn, Stub } from '../../../../testing/auth-testing';
import { toastKeys } from '../../../../testing/toast-testing';
import { appointmentsArabic as aar, arabicTranslations as ar } from '../../../../testing/transloco-testing';
import { LANGUAGE_STORAGE_KEY } from '../../../core/i18n/language';
import { LanguageService } from '../../../core/i18n/language.service';
import { AppointmentReschedule } from './appointment-reschedule';

const ROUTES: Routes = [
  { path: 'appointments/:reference/reschedule', component: AppointmentReschedule },
  { path: '**', component: Stub },
];

const NOW = new Date('2026-07-01T21:30:00Z'); // 00:30 on 2 July in Cairo
const slot = (startUtc: string): Slot => ({ startUtc, endUtc: new Date(Date.parse(startUtc) + 20 * 60_000).toISOString() });
const CURRENT = appointment('A7K2M9', '2026-07-03T07:00:00Z'); // 10:00 on 3 July in Cairo
const URL = `${APPOINTMENTS_URL}/A7K2M9`;

describe('AppointmentReschedule (D67)', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const root = () => harness.fixture.nativeElement as HTMLElement;
  const one = <T extends Element>(selector: string) => root().querySelector<T>(selector);
  const all = <T extends Element>(selector: string) => [...root().querySelectorAll<T>(selector)];
  const text = (selector: string) => one(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

  async function settle(): Promise<void> {
    for (let turn = 0; turn < 3; turn++) {
      harness.detectChanges();
      await Promise.resolve();
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
    harness.detectChanges();
  }

  const isSlots = (r: { method: string; url: string }) => r.method === 'GET' && r.url.endsWith('/available-slots');
  const isReschedule = (r: { method: string; url: string }) => r.method === 'POST' && r.url === `${URL}/reschedule`;

  async function answerSlots(slots: Slot[]): Promise<TestRequest> {
    const request = http.expectOne(isSlots);
    request.flush({ doctorId: 7, clinicId: 1, date: request.request.params.get('Date'), slotMinutes: 20, slots });
    await settle();
    return request;
  }

  async function open(record: Appointment = CURRENT): Promise<TestRequest> {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ar');
    await signIn(['patients.read'], 'token-1', grantsIn([1], ALL_APPOINTMENT_PERMISSIONS));
    await TestBed.inject(LanguageService).load();
    await TestBed.inject(TranslocoService).load('appointments/ar');
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/appointments/a7k2m9/reschedule');
    await settle();
    http.expectOne(URL).flush(record);
    await settle();
    return answerSlots([slot('2026-07-03T08:00:00Z'), slot('2026-07-03T08:20:00Z')]);
  }

  async function chooseAndSave(index = 0): Promise<void> {
    all<HTMLButtonElement>('.book-slot')[index].click();
    await settle();
    one<HTMLFormElement>('#reschedule-form')!.dispatchEvent(new Event('submit'));
    await settle();
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [...provideAuthTesting(ROUTES), provideTranslocoScope('appointments')] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    http.verify();
  });

  it('shows the current time and the same doctor\'s free slots in the same clinic, from the appointment\'s date', async () => {
    const slots = await open();

    expect(text('#reschedule-current')).toContain('أحمد علي');
    expect(text('#reschedule-current')).toContain('عيادة النيل');
    expect(slots.request.url).toBe('/api/clinics/1/doctors/7/available-slots');
    expect(slots.request.params.get('Date')).toBe('2026-07-03');
    expect(one<HTMLInputElement>('#reschedule-date')!.value).toBe('2026-07-03');
    expect(all('.book-slot')).toHaveLength(2);
  });

  it('another date reads that day\'s slots and clears the chosen one', async () => {
    await open();
    all<HTMLButtonElement>('.book-slot')[0].click();
    await settle();

    const input = one<HTMLInputElement>('#reschedule-date')!;
    input.value = '2026-07-04';
    input.dispatchEvent(new Event('change'));
    await settle();
    const slots = await answerSlots([slot('2026-07-04T08:00:00Z')]);

    expect(slots.request.params.get('Date')).toBe('2026-07-04');
    expect(all('.book-slot')[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('saves with the row version: a toast and the day view of the new date', async () => {
    await open();

    await chooseAndSave(1);
    const sent = http.expectOne(isReschedule);
    expect(sent.request.body).toEqual({ startUtc: '2026-07-03T08:20:00Z', rowVersion: CURRENT.rowVersion, confirmPatientOverlap: null });
    sent.flush({ ...CURRENT, startUtc: '2026-07-03T08:20:00Z' });
    await settle();

    expect(toastKeys()).toContain('appointments.flash.rescheduled');
    expect(TestBed.inject(Router).url).toBe('/appointments?clinic=1&date=2026-07-03');
  });

  it('a conflict (409): the banner, Save disabled until Reload, which keeps the chosen time', async () => {
    await open();

    await chooseAndSave(0);
    flushProblem(http.expectOne(isReschedule), 409, 'error.concurrency.conflict');
    await settle();

    expect(text('#reschedule-conflict')).toContain(aar.reschedule.conflict);
    expect(one<HTMLButtonElement>('#reschedule-save')!.disabled).toBe(true);

    one<HTMLButtonElement>('#reschedule-reload')!.click();
    await settle();
    http.expectOne(URL).flush({ ...CURRENT, rowVersion: 'AAAAAAAAB+A=' });
    await settle();

    expect(one('#reschedule-conflict')).toBeNull();
    expect(all('.book-slot')[0].getAttribute('aria-pressed')).toBe('true');
    one<HTMLFormElement>('#reschedule-form')!.dispatchEvent(new Event('submit'));
    await settle();
    expect(http.expectOne(isReschedule).request.body.rowVersion).toBe('AAAAAAAAB+A=');
  });

  it('slot taken (409): a message at the slots, which are read again', async () => {
    await open();

    await chooseAndSave(0);
    flushProblem(http.expectOne(isReschedule), 409, 'error.appointment.slot_taken');
    await settle();
    await answerSlots([slot('2026-07-03T08:20:00Z')]);

    expect(text('#reschedule-slot-error')).toBe(ar.error.appointment.slot_taken);
    expect(all('.book-slot')).toHaveLength(1);
  });

  it('patient overlap (409): the panel; "Book anyway" resends with the confirmation', async () => {
    await open();

    await chooseAndSave(0);
    flushProblem(http.expectOne(isReschedule), 409, 'error.appointment.patient_overlap', { body: { matchCount: 1 } });
    await settle();
    expect(text('#overlap-count')).toContain('1');

    one<HTMLButtonElement>('#overlap-book-anyway')!.click();
    await settle();
    const resent = http.expectOne(isReschedule);
    expect(resent.request.body.confirmPatientOverlap).toBe(true);
    resent.flush(CURRENT);
    await settle();
  });

  it('an appointment that has started or is final cannot move: a note, no form', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ar');
    await signIn([], 'token-1', grantsIn([1], ALL_APPOINTMENT_PERMISSIONS));
    await TestBed.inject(LanguageService).load();
    await TestBed.inject(TranslocoService).load('appointments/ar');
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/appointments/A7K2M9/reschedule');
    await settle();
    http.expectOne(URL).flush({ ...CURRENT, status: 'cancelled' });
    await settle();
    http.expectNone(isSlots); // nothing to choose from

    expect(text('#reschedule-not-movable')).toBe(aar.reschedule.not_movable);
    expect(one('#reschedule-form')).toBeNull();
  });

  it('an unknown reference is "not found"', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ar');
    await signIn([], 'token-1', grantsIn([1], ALL_APPOINTMENT_PERMISSIONS));
    await TestBed.inject(LanguageService).load();
    await TestBed.inject(TranslocoService).load('appointments/ar');
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/appointments/ZZZZZZ/reschedule');
    await settle();
    flushProblem(http.expectOne(`${APPOINTMENTS_URL}/ZZZZZZ`), 404, 'error.appointment.not_found');
    await settle();

    expect(text('#reschedule-not-found')).toBe(aar.not_found.reference);
  });
});
