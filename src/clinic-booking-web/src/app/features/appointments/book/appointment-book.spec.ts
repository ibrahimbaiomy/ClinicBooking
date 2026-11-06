import { HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslocoScope, TranslocoService } from '@jsverse/transloco';
import { Slot } from '../../../../api/appointments-api';
import { CurrentUser } from '../../../../api/auth-api';
import { ALL_APPOINTMENT_PERMISSIONS, appointment, grantsIn } from '../../../../testing/appointments-testing';
import { flushProblem, provideAuthTesting, signIn, Stub } from '../../../../testing/auth-testing';
import { doctor, pageOfDoctors } from '../../../../testing/doctors-testing';
import { pageOfPatients, patient } from '../../../../testing/patients-testing';
import { toastKeys } from '../../../../testing/toast-testing';
import { appointmentsArabic as aar, arabicTranslations as ar } from '../../../../testing/transloco-testing';
import { ToastService } from '../../../core/ui/toast.service';
import { LANGUAGE_STORAGE_KEY } from '../../../core/i18n/language';
import { LanguageService } from '../../../core/i18n/language.service';
import { AppointmentBook } from './appointment-book';

const ROUTES: Routes = [
  { path: 'appointments/new', component: AppointmentBook },
  { path: '**', component: Stub },
];

// 21:30 UTC on 1 July 2026 is 00:30 on 2 July in Cairo: "today" is 2 July.
const NOW = new Date('2026-07-01T21:30:00Z');
const TODAY = '2026-07-02';

const slot = (startUtc: string): Slot => ({ startUtc, endUtc: new Date(Date.parse(startUtc) + 20 * 60_000).toISOString() });
const SLOTS = [slot('2026-07-02T06:00:00Z'), slot('2026-07-02T06:20:00Z')];

describe('AppointmentBook (D67)', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const root = () => harness.fixture.nativeElement as HTMLElement;
  const one = <T extends Element>(selector: string) => root().querySelector<T>(selector);
  const all = <T extends Element>(selector: string) => [...root().querySelectorAll<T>(selector)];
  const text = (selector: string) => one(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const router = () => TestBed.inject(Router);
  const query = () => router().parseUrl(router().url).queryParams;

  async function settle(): Promise<void> {
    for (let turn = 0; turn < 3; turn++) {
      harness.detectChanges();
      await Promise.resolve();
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
    harness.detectChanges();
  }

  const isDoctors = (r: { method: string; url: string }) => r.method === 'GET' && r.url === '/api/doctors';
  const isSlots = (r: { method: string; url: string }) => r.method === 'GET' && r.url.endsWith('/available-slots');
  const isPatient = (id: number) => (r: { method: string; url: string }) => r.method === 'GET' && r.url === `/api/patients/${id}`;
  const isBook = (clinic: number) => (r: { method: string; url: string }) => r.method === 'POST' && r.url === `/api/clinics/${clinic}/appointments`;

  /** Answers every open request the page makes on its own (doctors, slots, the chosen patient). */
  async function answerAll(slots: Slot[] = SLOTS): Promise<TestRequest[]> {
    const slotRequests: TestRequest[] = [];
    for (let round = 0; round < 3; round++) {
      for (const r of http.match(isDoctors).filter((x) => !x.cancelled)) {
        r.flush(pageOfDoctors([doctor(7, 'أحمد علي', 'Ahmed Ali'), doctor(8, 'منى حسن', 'Mona Hassan')]));
      }
      for (const r of http.match(isSlots).filter((x) => !x.cancelled)) {
        slotRequests.push(r);
        r.flush({ doctorId: 7, clinicId: 1, date: r.request.params.get('Date'), slotMinutes: 20, slots });
      }
      for (const r of http.match(isPatient(3)).filter((x) => !x.cancelled)) r.flush(patient(3, 'سارة محمود', '+201012345678'));
      await settle();
    }
    return slotRequests;
  }

  async function open(
    path = '/appointments/new',
    user: Partial<CurrentUser> = grantsIn([1], ALL_APPOINTMENT_PERMISSIONS),
    globals = ['patients.read', 'patients.create'],
  ): Promise<void> {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ar');
    await signIn(globals, 'token-1', user);
    await TestBed.inject(LanguageService).load();
    await TestBed.inject(TranslocoService).load('appointments/ar');
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(path);
    await settle();
  }

  async function select(id: string, value: string): Promise<void> {
    const element = one<HTMLSelectElement>(`#${id}`)!;
    element.value = value;
    element.dispatchEvent(new Event('change'));
    await settle();
  }

  async function setDate(id: string, value: string): Promise<void> {
    const input = one<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('change'));
    await settle();
  }

  async function chooseSlot(index: number): Promise<void> {
    all<HTMLButtonElement>('.book-slot')[index].click();
    await settle();
  }

  async function submit(): Promise<void> {
    one<HTMLFormElement>('#book-form')!.dispatchEvent(new Event('submit'));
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

  it('without patients.read it says so and shows no form (D67)', async () => {
    await open('/appointments/new', grantsIn([1], ['appointments.book']), []);

    expect(text('#book-no-patients')).toBe(aar.book.needs_patients_read);
    expect(one('#book-form')).toBeNull();
  });

  it('offers only clinics with appointments.book; with exactly one it is chosen', async () => {
    const user: Partial<CurrentUser> = {
      clinicPermissions: [...grantsIn([1], ['appointments.book']).clinicPermissions!, ...grantsIn([2], ['appointments.read']).clinicPermissions!],
    };
    await open('/appointments/new', user);
    await answerAll();

    expect(all<HTMLOptionElement>('#book-clinic option').map((o) => o.value)).toEqual(['', '1']);
    expect(one<HTMLSelectElement>('#book-clinic')!.value).toBe('1');
  });

  it('steps in order: the doctor\'s free slots for the date (today in Cairo by default) as time buttons', async () => {
    await open('/appointments/new?clinic=1&doctor=7');
    const [slots] = await answerAll();

    expect(slots.request.url).toBe('/api/clinics/1/doctors/7/available-slots');
    expect(slots.request.params.get('Date')).toBe(TODAY);
    expect(one<HTMLInputElement>('#book-date')!.getAttribute('min')).toBe(TODAY);
    expect(all('.book-slot').map((b) => b.textContent?.trim())).toHaveLength(2);
    expect(all('.book-slot')[0].textContent).toContain('09:00');

    await chooseSlot(1);
    expect(all('.book-slot').map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
  });

  it('no free times says so', async () => {
    await open('/appointments/new?clinic=1&doctor=7');
    await answerAll([]);

    expect(text('#book-no-slots')).toBe(aar.book.no_slots);
  });

  describe('clearing follows real dependencies only (D67)', () => {
    it('a new clinic clears the doctor, the date and the slot; the patient stays', async () => {
      await open('/appointments/new?clinic=1&doctor=7&date=2026-07-05&patient=3', grantsIn([1, 2], ALL_APPOINTMENT_PERMISSIONS));
      await answerAll();
      await chooseSlot(0);

      await select('book-clinic', '2');
      await answerAll();

      expect(query()).toEqual({ clinic: '2', patient: '3' });
      expect(one('.book-slot')).toBeNull(); // no doctor chosen: no slots
      expect(text('#book-patient')).toContain('سارة محمود');
    });

    it('a new doctor keeps the date and clears the slot; the patient stays', async () => {
      await open('/appointments/new?clinic=1&doctor=7&date=2026-07-05&patient=3');
      await answerAll();
      await chooseSlot(0);

      await select('book-doctor', '8');
      const [slots] = await answerAll();

      expect(query()).toEqual({ clinic: '1', doctor: '8', date: '2026-07-05', patient: '3' });
      expect(slots.request.params.get('Date')).toBe('2026-07-05');
      expect(all('.book-slot').every((b) => b.getAttribute('aria-pressed') === 'false')).toBe(true);
      expect(one('#book-patient')).not.toBeNull();
    });

    it('a new date clears the slot; the patient stays', async () => {
      await open('/appointments/new?clinic=1&doctor=7&patient=3');
      await answerAll();
      await chooseSlot(0);

      await setDate('book-date', '2026-07-06');
      const [slots] = await answerAll();

      expect(slots.request.params.get('Date')).toBe('2026-07-06');
      expect(all('.book-slot').every((b) => b.getAttribute('aria-pressed') === 'false')).toBe(true);
      expect(query()['patient']).toBe('3');
    });
  });

  describe('the patient', () => {
    async function search(term: string): Promise<TestRequest> {
      const input = one<HTMLInputElement>('#book-patient-search')!;
      input.value = term;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      await settle();
      return http.expectOne((r) => r.method === 'GET' && r.url === '/api/patients');
    }

    it('a search by name or phone lists the first 20 with name and phone, and a "refine" hint beyond', async () => {
      await open('/appointments/new?clinic=1&doctor=7');
      await answerAll();

      const request = await search('سارة');
      expect(request.request.params.get('Search')).toBe('سارة');
      expect(request.request.params.get('PageSize')).toBe('20');
      request.flush(pageOfPatients([patient(3, 'سارة محمود', '+201012345678')], 45));
      await settle();

      expect(text('#book-patient-results')).toContain('سارة محمود');
      expect(text('#book-patient-results')).toContain('010 1234 5678');
      expect(one('#book-patient-refine')).not.toBeNull();

      one<HTMLButtonElement>('.book-choose-patient')!.click();
      await settle();
      expect(query()['patient']).toBe('3');
      await answerAll();
      expect(text('#book-patient')).toContain('سارة محمود');
    });

    it('no match says so', async () => {
      await open('/appointments/new?clinic=1&doctor=7');
      await answerAll();

      (await search('zzz')).flush(pageOfPatients([]));
      await settle();

      expect(text('#book-patient-none')).toBe(aar.book.patient_none);
    });

    it('"New patient" opens the patient form with a return to this booking (only with patients.create)', async () => {
      await open('/appointments/new?clinic=1&doctor=7&date=2026-07-05');
      await answerAll();

      const link = one<HTMLAnchorElement>('#book-new-patient')!;
      const target = router().parseUrl(link.getAttribute('href')!);
      expect(target.root.children['primary'].segments.map((s) => s.path)).toEqual(['patients', 'new']);
      expect(target.queryParams['returnUrl']).toBe('/appointments/new?clinic=1&doctor=7&date=2026-07-05');
    });

    it('without patients.create there is no "New patient"', async () => {
      await open('/appointments/new?clinic=1', grantsIn([1], ALL_APPOINTMENT_PERMISSIONS), ['patients.read']);
      await answerAll();

      expect(one('#book-new-patient')).toBeNull();
    });
  });

  describe('booking', () => {
    async function ready(user?: Partial<CurrentUser>): Promise<void> {
      await open('/appointments/new?clinic=1&doctor=7&date=2026-07-02&patient=3', user);
      await answerAll();
      await chooseSlot(0);
    }

    it('incomplete steps are named, nothing is sent', async () => {
      await open('/appointments/new?clinic=1&doctor=7');
      await answerAll();

      await submit();

      expect(text('#book-error')).toBe(aar.book.incomplete);
      http.expectNone(isBook(1));
    });

    it('success: a toast with the reference, then the day view of that clinic, date and doctor', async () => {
      await ready();

      await submit();
      const sent = http.expectOne(isBook(1));
      expect(sent.request.body).toEqual({ doctorId: '7', patientId: '3', startUtc: SLOTS[0].startUtc, confirmPatientOverlap: null });
      sent.flush(appointment('A7K2M9', SLOTS[0].startUtc));
      await settle();

      expect(toastKeys()).toContain('appointments.flash.booked');
      expect(TestBed.inject(ToastService).toasts().at(-1)!.params).toEqual({ reference: 'A7K2M9' });
      expect(router().url).toBe('/appointments?clinic=1&date=2026-07-02&doctor=7');
    });

    it('a booker without appointments.read there gets a fresh booking page with the toast', async () => {
      await ready(grantsIn([1], ['appointments.book']));

      await submit();
      http.expectOne(isBook(1)).flush(appointment('A7K2M9', SLOTS[0].startUtc));
      await settle();
      await answerAll();

      expect(toastKeys()).toContain('appointments.flash.booked');
      expect(router().url).toBe('/appointments/new?clinic=1');
    });

    it('slot taken (409): a message at the slots, which are read again, and the slot is cleared', async () => {
      await ready();

      await submit();
      flushProblem(http.expectOne(isBook(1)), 409, 'error.appointment.slot_taken');
      await settle();
      const [reloaded] = await answerAll([SLOTS[1]]);

      expect(reloaded).toBeDefined();
      expect(text('#book-slot-error')).toBe(ar.error.appointment.slot_taken);
      expect(all('.book-slot')).toHaveLength(1);
      expect(all('.book-slot')[0].getAttribute('aria-pressed')).toBe('false');
    });

    it('patient overlap (409): the panel lists the matches; "Book anyway" resends with the confirmation', async () => {
      await ready();

      await submit();
      flushProblem(http.expectOne(isBook(1)), 409, 'error.appointment.patient_overlap', {
        body: {
          matchCount: 2,
          matches: [
            {
              startUtc: '2026-07-02T06:00:00Z',
              endUtc: '2026-07-02T06:30:00Z',
              doctor: { id: 9, nameAr: 'هالة سعيد', nameEn: 'Hala Said' },
              clinic: { id: 2, nameAr: 'عيادة النور', nameEn: 'Al Noor Clinic' },
            },
          ],
        },
      });
      await settle();

      expect(text('#overlap-matches')).toContain('هالة سعيد');
      expect(text('#overlap-matches')).toContain('عيادة النور');
      expect(one('#overlap-more')).not.toBeNull();
      expect(document.activeElement?.id).toBe('overlap-panel');
      expect(one<HTMLButtonElement>('#book-submit')!.disabled).toBe(true);

      one<HTMLButtonElement>('#overlap-book-anyway')!.click();
      await settle();
      const resent = http.expectOne(isBook(1));
      expect(resent.request.body.confirmPatientOverlap).toBe(true);
      resent.flush(appointment('A7K2M9', SLOTS[0].startUtc));
      await settle();
      expect(router().url).toContain('/appointments?');
    });

    it('patient overlap without appointments.read there: the count only; Cancel hides the panel', async () => {
      await ready();

      await submit();
      flushProblem(http.expectOne(isBook(1)), 409, 'error.appointment.patient_overlap', { body: { matchCount: 1 } });
      await settle();

      expect(text('#overlap-count')).toContain('1');
      expect(one('#overlap-matches')).toBeNull();

      one<HTMLButtonElement>('#overlap-cancel')!.click();
      await settle();
      expect(one('#overlap-panel')).toBeNull();
      http.expectNone(isBook(1));
    });

    it('rule 422s go to their step: the doctor; the patient (400 on patientId); the rest form-level', async () => {
      await ready();

      await submit();
      flushProblem(http.expectOne(isBook(1)), 422, 'error.appointment.doctor_not_available');
      await settle();
      expect(text('#book-doctor-error')).toBe(ar.error.appointment.doctor_not_available);

      await submit();
      flushProblem(http.expectOne(isBook(1)), 400, 'error.validation.failed', {
        body: { errors: { patientId: ['error.appointment.patient_unavailable'] } },
      });
      await settle();
      expect(text('#book-patient-error')).toBe(ar.error.appointment.patient_unavailable);

      await submit();
      flushProblem(http.expectOne(isBook(1)), 403, 'error.auth.forbidden');
      await settle();
      expect(text('#book-error')).toBe(ar.error.auth.forbidden);
    });

    it('on leave or off the grid (422): at the slots, which are read again', async () => {
      await ready();

      await submit();
      flushProblem(http.expectOne(isBook(1)), 422, 'error.appointment.on_leave');
      await settle();
      await answerAll([]);

      expect(text('#book-slot-error')).toBe(ar.error.appointment.on_leave);
      expect(text('#book-no-slots')).toBe(aar.book.no_slots);
    });
  });
});
