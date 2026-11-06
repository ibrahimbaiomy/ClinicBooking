import { HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslocoScope, TranslocoService } from '@jsverse/transloco';
import { Appointment } from '../../../../api/appointments-api';
import { CurrentUser } from '../../../../api/auth-api';
import { ALL_APPOINTMENT_PERMISSIONS, APPOINTMENTS_URL, appointment, grantsIn } from '../../../../testing/appointments-testing';
import { flushProblem, provideAuthTesting, signIn, Stub } from '../../../../testing/auth-testing';
import { installDialogPolyfill } from '../../../../testing/dialog-polyfill';
import { doctor, pageOfDoctors } from '../../../../testing/doctors-testing';
import { toastKeys } from '../../../../testing/toast-testing';
import { appointmentsArabic as aar, arabicTranslations as ar } from '../../../../testing/transloco-testing';
import { formatIntl } from '../../../core/format/intl';
import { LANGUAGE_STORAGE_KEY } from '../../../core/i18n/language';
import { LanguageService } from '../../../core/i18n/language.service';
import { AppointmentsDay } from './appointments-day';

const ROUTES: Routes = [
  { path: 'appointments', component: AppointmentsDay },
  { path: '**', component: Stub },
];

// 21:30 UTC on 1 July 2026 is 00:30 on 2 July in Cairo (+3): "today" is 2 July.
const NOW = new Date('2026-07-01T21:30:00Z');
const TODAY = '2026-07-02';

const DAY_URL = (clinic: number) => `/api/clinics/${clinic}/appointments`;

/** 10:00 Cairo on 2 July (future) and 00:10 Cairo on 2 July (already started at 00:30). */
const FUTURE = appointment('A7K2M9', '2026-07-02T07:00:00Z');
const STARTED = appointment('B3C4D5', '2026-07-01T21:10:00Z', {
  patient: { id: 4, name: 'John Smith', phone: '+201112223334', isDeleted: false },
});

describe('AppointmentsDay (D67)', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const root = () => harness.fixture.nativeElement as HTMLElement;
  const one = <T extends Element>(selector: string) => root().querySelector<T>(selector);
  const all = <T extends Element>(selector: string) => [...root().querySelectorAll<T>(selector)];
  const text = (selector: string) => one(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const row = (reference: string) => one<HTMLTableRowElement>(`tr[data-reference="${reference}"]`)!;
  const dialog = () => one<HTMLDialogElement>('dialog')!;
  const dialogButtons = () => [...dialog().querySelectorAll<HTMLButtonElement>(':scope > div:last-of-type button')];
  const url = () => TestBed.inject(Router).url;

  async function settle(): Promise<void> {
    for (let turn = 0; turn < 3; turn++) {
      harness.detectChanges();
      await Promise.resolve();
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
    harness.detectChanges();
  }

  const isDay = (clinic: number) => (r: { method: string; url: string }) => r.method === 'GET' && r.url === DAY_URL(clinic);
  const isDoctors = (r: { method: string; url: string }) => r.method === 'GET' && r.url === '/api/doctors';

  /** Answers the doctors select and returns the day request (not yet answered). */
  async function answerDoctors(): Promise<void> {
    for (const request of http.match(isDoctors)) {
      request.flush(pageOfDoctors([doctor(7, 'أحمد علي', 'Ahmed Ali'), doctor(8, 'منى حسن', 'Mona Hassan')]));
    }
    await settle();
  }

  async function open(path = '/appointments', user: Partial<CurrentUser> = grantsIn([1], ALL_APPOINTMENT_PERMISSIONS), globals = ['patients.read']): Promise<void> {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ar');
    await signIn(globals, 'token-1', user);
    await TestBed.inject(LanguageService).load();
    await TestBed.inject(TranslocoService).load('appointments/ar');
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(path);
    await settle();
    await answerDoctors();
  }

  async function answerDay(clinic: number, items: Appointment[]): Promise<TestRequest> {
    const request = http.expectOne(isDay(clinic));
    request.flush(items);
    await settle();
    return request;
  }

  async function click(element: HTMLElement | null): Promise<void> {
    element!.click();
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

  describe('the URL is the state', () => {
    it('by default: the first clinic the user may read, today in Cairo (after midnight), every doctor', async () => {
      await open();

      const request = await answerDay(1, []);
      expect(request.request.params.get('Date')).toBe(TODAY);
      expect(request.request.params.has('DoctorId')).toBe(false);
      expect(one<HTMLInputElement>('#day-date')!.value).toBe(TODAY);
    });

    it('clinic, date and doctor come from the URL; the doctor select lists the clinic\'s active doctors', async () => {
      await open('/appointments?clinic=1&date=2026-07-10&doctor=8');

      const request = await answerDay(1, []);
      expect(request.request.params.get('Date')).toBe('2026-07-10');
      expect(request.request.params.get('DoctorId')).toBe('8');
      expect(one<HTMLSelectElement>('#day-doctor')!.value).toBe('8');
      expect(all<HTMLOptionElement>('#day-doctor option').map((o) => o.value)).toEqual(['', '7', '8']);
    });

    it('asks the API for the clinic\'s active doctors only', async () => {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ar');
      await signIn(['patients.read'], 'token-1', grantsIn([1], ALL_APPOINTMENT_PERMISSIONS));
      await TestBed.inject(LanguageService).load();
      await TestBed.inject(TranslocoService).load('appointments/ar');
      harness = await RouterTestingHarness.create();
      await harness.navigateByUrl('/appointments');
      await settle();

      const doctors = http.expectOne(isDoctors);
      expect(doctors.request.params.get('ClinicId')).toBe('1');
      expect(doctors.request.params.get('IsActive')).toBe('true');
      expect(doctors.request.params.get('PageSize')).toBe('100');
      doctors.flush(pageOfDoctors([]));
      await settle();
      await answerDay(1, []);
    });

    it('previous day, next day and Today move by Cairo calendar days', async () => {
      await open('/appointments?clinic=1&date=2026-07-01');
      await answerDay(1, []);

      await click(one('#day-next'));
      expect(url()).toContain('date=2026-07-02');
      await answerDay(1, []);

      await click(one('#day-next'));
      expect(url()).toContain('date=2026-07-03');
      await answerDay(1, []);

      await click(one('#day-previous'));
      await click(one('#day-previous'));
      await click(one('#day-previous'));
      expect(url()).toContain('date=2026-06-30');
      // Each step cancelled the request before it (a newer query wins); only the last one is answered.
      for (const request of http.match(isDay(1)).filter((r) => !r.cancelled)) request.flush([]);
      await settle();

      await click(one('#day-today'));
      expect(url()).toContain(`date=${TODAY}`);
      await answerDay(1, []);
    });

    it('an invalid date or doctor in the URL falls back to today and every doctor', async () => {
      await open('/appointments?clinic=1&date=2026-02-30&doctor=abc');

      const request = await answerDay(1, []);
      expect(request.request.params.get('Date')).toBe(TODAY);
      expect(request.request.params.has('DoctorId')).toBe(false);
    });

    it('changing the clinic clears the doctor', async () => {
      await open('/appointments?clinic=1&doctor=7', grantsIn([1, 2], ALL_APPOINTMENT_PERMISSIONS));
      await answerDay(1, []);

      const select = one<HTMLSelectElement>('#day-clinic')!;
      select.value = '2';
      select.dispatchEvent(new Event('change'));
      await settle();
      await answerDoctors();

      expect(url()).toContain('clinic=2');
      expect(url()).not.toContain('doctor=');
      await answerDay(2, []);
    });
  });

  describe('clinics follow the permission (D67)', () => {
    it('the clinic select offers only clinics with appointments.read; a clinic in the URL without it is ignored', async () => {
      const user: Partial<CurrentUser> = {
        clinicPermissions: [
          ...grantsIn([1], ['appointments.read']).clinicPermissions!,
          ...grantsIn([3], ['appointments.book']).clinicPermissions!,
        ],
      };
      await open('/appointments?clinic=3', user);

      expect(all<HTMLOptionElement>('#day-clinic option').map((o) => o.value)).toEqual(['1']);
      await answerDay(1, []);
      http.expectNone(isDay(3));
    });

    it('with appointments.book only: a note and the Book button, no list', async () => {
      await open('/appointments', grantsIn([3], ['appointments.book']));

      expect(text('#day-no-read')).toContain(aar.day.no_read);
      expect(one<HTMLAnchorElement>('#day-book-anywhere')!.getAttribute('href')).toBe('/appointments/new');
      expect(one('#day-clinic')).toBeNull();
    });

    it('Book carries clinic, date and doctor, and shows only with appointments.book in the clinic', async () => {
      await open('/appointments?clinic=1&date=2026-07-10&doctor=7');
      await answerDay(1, []);

      const book = one<HTMLAnchorElement>('#day-book')!;
      expect(book.getAttribute('data-action')).toBe('add');
      expect(book.getAttribute('href')).toBe('/appointments/new?clinic=1&date=2026-07-10&doctor=7');
    });

    it('without appointments.book in the clinic there is no Book button', async () => {
      await open('/appointments', grantsIn([1], ['appointments.read']));
      await answerDay(1, []);

      expect(one('#day-book')).toBeNull();
    });
  });

  describe('rows', () => {
    it('an empty day says so', async () => {
      await open();
      await answerDay(1, []);

      expect(text('#day-empty')).toBe(aar.day.empty);
    });

    it('shows the Cairo time, doctor, patient name and phone, status in words and the reference left to right', async () => {
      await open();
      await answerDay(1, [STARTED, FUTURE]);

      expect(all('tbody tr').map((tr) => tr.getAttribute('data-reference'))).toEqual(['B3C4D5', 'A7K2M9']);
      const cells = [...row('A7K2M9').querySelectorAll('td')].map((td) => td.textContent?.replace(/\s+/g, ' ').trim());
      expect(cells[0]).toBe(formatIntl(FUTURE.startUtc, 'time', 'ar')); // 10:00 in Cairo
      expect(cells[0]).toContain('10:00');
      expect(cells[1]).toBe('أحمد علي');
      expect(cells[2]).toContain('سارة محمود');
      expect(cells[2]).toContain('010 1234 5678');
      expect(cells[3]).toBe(aar.status.booked);
      expect(row('A7K2M9').querySelector('a.font-mono')!.getAttribute('dir')).toBe('ltr');
      expect(row('A7K2M9').querySelector('a.font-mono')!.getAttribute('href')).toBe('/appointments/A7K2M9');
      expect(row('B3C4D5').querySelector('td')!.textContent?.trim()).toBe(formatIntl(STARTED.startUtc, 'time', 'ar')); // 00:10 in Cairo
    });

    it('marks a deleted doctor or patient "(deleted)"', async () => {
      await open();
      await answerDay(1, [
        appointment('A7K2M9', '2026-07-02T07:00:00Z', {
          doctor: { id: 7, nameAr: 'أحمد علي', nameEn: 'Ahmed Ali', isDeleted: true },
          patient: { id: 3, name: 'سارة محمود', phone: '+201012345678', isDeleted: true },
        }),
      ]);

      expect(row('A7K2M9').querySelector('.doctor-deleted')!.textContent?.trim()).toBe(aar.deleted);
      expect(row('A7K2M9').querySelector('.patient-deleted')!.textContent?.trim()).toBe(aar.deleted);
    });

    it('without patients.read the API sends no name or phone, and the row says so', async () => {
      await open('/appointments', grantsIn([1], ALL_APPOINTMENT_PERMISSIONS), []);
      await answerDay(1, [appointment('A7K2M9', '2026-07-02T07:00:00Z', { patient: { id: 3, name: null, phone: null, isDeleted: false } })]);

      expect(row('A7K2M9').querySelectorAll('td')[2].textContent?.trim()).toBe(aar.patient_hidden);
    });

    it('actions follow the state: Reschedule and Cancel before the start, Completed and No-show after it, none when final', async () => {
      await open();
      await answerDay(1, [STARTED, FUTURE, appointment('C6D7E8', '2026-07-02T08:00:00Z', { status: 'cancelled' })]);

      const actions = (reference: string) =>
        [...row(reference).querySelectorAll('td:last-child a, td:last-child button')].map((a) => a.className.match(/row-[a-z-]+/)?.[0]);
      expect(actions('A7K2M9')).toEqual(['row-reschedule', 'row-cancel']);
      expect(actions('B3C4D5')).toEqual(['row-complete', 'row-no-show']);
      expect(actions('C6D7E8')).toEqual([]);
      expect(row('A7K2M9').querySelector('.row-reschedule')!.getAttribute('href')).toBe('/appointments/A7K2M9/reschedule');
    });

    it('actions follow each permission separately', async () => {
      await open('/appointments', grantsIn([1], ['appointments.read', 'appointments.cancel']));
      await answerDay(1, [STARTED, FUTURE]);

      expect(row('A7K2M9').querySelector('.row-reschedule')).toBeNull();
      expect(row('A7K2M9').querySelector('.row-cancel')).not.toBeNull();
      expect(row('B3C4D5').querySelector('.row-complete')).toBeNull();
    });

    it('the cards below md carry the same rows and actions', async () => {
      await open();
      await answerDay(1, [FUTURE]);

      const card = one('li[data-reference="A7K2M9"]')!;
      expect(card.querySelector('.row-cancel')).not.toBeNull();
      expect(card.textContent).toContain(formatIntl(FUTURE.startUtc, 'time', 'ar'));
    });
  });

  describe('find by reference', () => {
    it('a malformed reference shows "not found" without a request or navigation', async () => {
      await open();
      await answerDay(1, []);

      const input = one<HTMLInputElement>('#day-reference')!;
      input.value = 'A7K2M0';
      input.dispatchEvent(new Event('input'));
      await click(one('#day-find'));

      expect(text('#day-reference-error')).toBe(aar.not_found.reference);
      expect(url()).toContain('/appointments');
      expect(url()).not.toContain('A7K2M0');
    });

    it('a well-formed reference opens its page, upper-cased', async () => {
      await open();
      await answerDay(1, []);

      const input = one<HTMLInputElement>('#day-reference')!;
      input.value = ' a7k2m9 ';
      input.dispatchEvent(new Event('input'));
      await click(one('#day-find'));

      expect(url()).toBe('/appointments/A7K2M9');
    });
  });

  describe('Cancel, Completed and No-show (confirmed)', () => {
    it('Cancel: a red outline with x-circle, sends the row version, toasts and reloads the day', async () => {
      await open();
      await answerDay(1, [FUTURE]);

      await click(row('A7K2M9').querySelector('.row-cancel'));
      expect(dialog().open).toBe(true);
      expect(document.activeElement).toBe(dialogButtons()[0]);
      const confirm = dialogButtons()[1];
      expect(confirm.getAttribute('data-action')).toBe('danger');
      expect(confirm.querySelector('cb-icon')!.getAttribute('data-icon')).toBe('x-circle');
      expect(dialog().textContent).toContain('A7K2M9');

      await click(confirm);
      const sent = http.expectOne({ method: 'POST', url: `${APPOINTMENTS_URL}/A7K2M9/cancel` });
      expect(sent.request.body).toEqual({ rowVersion: FUTURE.rowVersion });
      sent.flush({ ...FUTURE, status: 'cancelled' });
      await settle();

      expect(dialog().open).toBe(false);
      expect(toastKeys()).toContain('appointments.flash.cancelled');
      await answerDay(1, [{ ...FUTURE, status: 'cancelled' }]);
      expect(row('A7K2M9').querySelectorAll('td')[3].textContent?.trim()).toBe(aar.status.cancelled);
    });

    it('Completed: a green outline with check-circle; No-show: a red outline with person-x', async () => {
      await open();
      await answerDay(1, [STARTED]);

      await click(row('B3C4D5').querySelector('.row-complete'));
      expect(dialogButtons()[1].getAttribute('data-action')).toBe('save-new');
      expect(dialogButtons()[1].className).toContain('text-green-700');
      expect(dialogButtons()[1].querySelector('cb-icon')!.getAttribute('data-icon')).toBe('check-circle');
      await click(dialogButtons()[1]);
      http.expectOne({ method: 'POST', url: `${APPOINTMENTS_URL}/B3C4D5/complete` }).flush({ ...STARTED, status: 'completed' });
      await settle();
      expect(toastKeys()).toContain('appointments.flash.completed');
      await answerDay(1, [STARTED]);

      await click(row('B3C4D5').querySelector('.row-no-show'));
      expect(dialogButtons()[1].getAttribute('data-action')).toBe('danger');
      expect(dialogButtons()[1].querySelector('cb-icon')!.getAttribute('data-icon')).toBe('person-x');
      await click(dialogButtons()[1]);
      http.expectOne({ method: 'POST', url: `${APPOINTMENTS_URL}/B3C4D5/no-show` }).flush({ ...STARTED, status: 'noShow' });
      await settle();
      expect(toastKeys()).toContain('appointments.flash.no_show');
      await answerDay(1, []);
    });

    it('a conflict or a state error stays in the dialog, translated; closing reloads the day', async () => {
      await open();
      await answerDay(1, [FUTURE]);

      await click(row('A7K2M9').querySelector('.row-cancel'));
      await click(dialogButtons()[1]);
      flushProblem(http.expectOne({ method: 'POST', url: `${APPOINTMENTS_URL}/A7K2M9/cancel` }), 409, 'error.concurrency.conflict');
      await settle();
      expect(dialog().open).toBe(true);
      expect(dialog().querySelector('[role="alert"]')!.textContent?.trim()).toBe(ar.error.concurrency.conflict);

      await click(dialogButtons()[1]);
      flushProblem(http.expectOne({ method: 'POST', url: `${APPOINTMENTS_URL}/A7K2M9/cancel` }), 422, 'error.appointment.already_started');
      await settle();
      expect(dialog().querySelector('[role="alert"]')!.textContent?.trim()).toBe(ar.error.appointment.already_started);

      await click(dialogButtons()[0]);
      expect(dialog().open).toBe(false);
      await answerDay(1, [FUTURE]);
    });
  });
});
