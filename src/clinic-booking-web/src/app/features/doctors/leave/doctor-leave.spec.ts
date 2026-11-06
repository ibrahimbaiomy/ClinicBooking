import { HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslocoScope, TranslocoService } from '@jsverse/transloco';
import { CurrentUser } from '../../../../api/auth-api';
import { Doctor } from '../../../../api/doctors-api';
import { flushProblem, provideAuthTesting, signIn, Stub } from '../../../../testing/auth-testing';
import { installDialogPolyfill } from '../../../../testing/dialog-polyfill';
import { AHMED, DOCTORS_URL, managerOf } from '../../../../testing/doctors-testing';
import { toastKeys } from '../../../../testing/toast-testing';
import { arabicTranslations as ar, doctorsArabic as dar } from '../../../../testing/transloco-testing';
import { LANGUAGE_STORAGE_KEY } from '../../../core/i18n/language';
import { LanguageService } from '../../../core/i18n/language.service';
import { DoctorLeavePage } from './doctor-leave';

const ROUTES: Routes = [
  { path: 'doctors/:id/leave', component: DoctorLeavePage },
  { path: '**', component: Stub },
];

const URL = `${DOCTORS_URL}/7`;
const LEAVE_URL = `${URL}/leave-days`;

// 21:30 UTC on 1 July 2026 is already 2 July in Cairo (+3): "today" on this page is 2 July.
const NOW = new Date('2026-07-01T21:30:00Z');
const TODAY = '2026-07-02';

describe('DoctorLeavePage (D66, D67)', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  const root = () => harness.fixture.nativeElement as HTMLElement;
  const one = <T extends Element>(selector: string) => root().querySelector<T>(selector);
  const all = <T extends Element>(selector: string) => [...root().querySelectorAll<T>(selector)];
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

  const isList = (r: { method: string; url: string }) => r.method === 'GET' && r.url === LEAVE_URL;

  function answerList(dates: string[]): TestRequest {
    const request = http.expectOne(isList);
    request.flush({ doctorId: 7, dates });
    return request;
  }

  async function open(user: Partial<CurrentUser> = managerOf(1), dates: string[] = ['2026-07-10'], record: Doctor = AHMED): Promise<TestRequest> {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ar');
    await signIn([], 'token-1', user);
    await TestBed.inject(LanguageService).load();
    await TestBed.inject(TranslocoService).load('doctors/ar');
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/doctors/7/leave', DoctorLeavePage);
    await settle();
    http.expectOne(URL).flush(record);
    await settle();
    const list = answerList(dates);
    await settle();
    return list;
  }

  async function type(id: string, value: string): Promise<void> {
    const input = one<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await settle();
  }

  async function submit(): Promise<void> {
    one<HTMLFormElement>('#leave-form')!.dispatchEvent(new Event('submit'));
    await settle();
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    installDialogPolyfill();
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [...provideAuthTesting(ROUTES), provideTranslocoScope('doctors')] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  it('lists upcoming leave from today in Cairo (a year ahead), with Remove for a manager', async () => {
    const list = await open();

    expect(list.request.params.get('from')).toBe(TODAY);
    expect(list.request.params.get('to')).toBe('2027-07-02'); // 366 days, both ends included
    expect(text('h2')).toContain('أحمد علي');
    expect(all('li[data-date]').map((li) => li.getAttribute('data-date'))).toEqual(['2026-07-10']);
    expect(all('.leave-remove')).toHaveLength(1);
    expect(one('#leave-form')).not.toBeNull();
    expect(one<HTMLInputElement>('#leave-from')!.getAttribute('min')).toBe(TODAY);
  });

  it('without doctors.manage in any of the doctor\'s clinics it is read-only', async () => {
    await open(managerOf(3));

    expect(one('#leave-read-only')).not.toBeNull();
    expect(all('.leave-remove')).toHaveLength(0);
    expect(one('#leave-form')).toBeNull();
  });

  it('no upcoming leave says so', async () => {
    await open(managerOf(1), []);

    expect(text('#leave-none')).toBe(dar.leave.none);
  });

  it('checks the range before sending: required, not in the past, to after from, at most 60 days', async () => {
    await open();

    await submit();
    expect(text('#leave-from-error')).toBe(ar.error.doctor.leave_from_required);
    expect(text('#leave-to-error')).toBe(ar.error.doctor.leave_to_required);

    await type('leave-from', '2026-07-01'); // yesterday in Cairo
    await type('leave-to', '2026-07-01');
    await submit();
    expect(text('#leave-from-error')).toBe(ar.error.doctor.leave_in_past);

    await type('leave-from', '2026-07-05');
    await type('leave-to', '2026-07-04');
    await submit();
    expect(text('#leave-to-error')).toBe(ar.error.doctor.leave_range_invalid);

    await type('leave-to', '2026-09-03'); // 61 days
    await submit();
    expect(text('#leave-to-error')).toBe(ar.error.doctor.leave_range_too_long);
    expect(one<HTMLInputElement>('#leave-to')!.getAttribute('max')).toBe('2026-09-02');

    http.expectNone((r) => r.method === 'POST');
  });

  it('adds a range: a toast, the list reloads and the form clears', async () => {
    await open();
    await type('leave-from', TODAY);
    await type('leave-to', '2026-07-03');

    await submit();
    const sent = http.expectOne((r) => r.method === 'POST' && r.url === LEAVE_URL);
    expect(sent.request.body).toEqual({ from: TODAY, to: '2026-07-03', confirmCancelAppointments: null });
    sent.flush({ doctorId: 7, dates: [TODAY, '2026-07-03'] });
    await settle();
    answerList([TODAY, '2026-07-03', '2026-07-10']);
    await settle();

    expect(toastKeys()).toContain('doctors.flash.leave_added');
    expect(all('li[data-date]')).toHaveLength(3);
    expect(one<HTMLInputElement>('#leave-from')!.value).toBe('');
  });

  it('upcoming appointments on those days (409): a dialog with the count; confirming resends with the flag', async () => {
    await open();
    await type('leave-from', TODAY);
    await type('leave-to', '2026-07-04');

    await submit();
    flushProblem(http.expectOne((r) => r.method === 'POST'), 409, 'error.doctor.leave_has_appointments', {
      body: { appointmentCount: 5 },
    });
    await settle();

    expect(dialog().open).toBe(true);
    expect(dialog().querySelector('.leave-cancel-count')?.textContent).toContain('5');
    expect(dialogButtons()[1].querySelector('cb-icon')!.getAttribute('data-icon')).toBe('calendar-x');

    dialogButtons()[1].click();
    await settle();
    const resent = http.expectOne((r) => r.method === 'POST');
    expect(resent.request.body).toEqual({ from: TODAY, to: '2026-07-04', confirmCancelAppointments: true });
    resent.flush({ doctorId: 7, dates: [] });
    await settle();
    answerList([TODAY]);
    await settle();

    expect(dialog().open).toBe(false);
    expect(toastKeys()).toContain('doctors.flash.leave_added');
  });

  it('going back from the dialog sends nothing and keeps the range', async () => {
    await open();
    await type('leave-from', TODAY);
    await type('leave-to', TODAY);
    await submit();
    flushProblem(http.expectOne((r) => r.method === 'POST'), 409, 'error.doctor.leave_has_appointments', {
      body: { appointmentCount: 1 },
    });
    await settle();

    dialogButtons()[0].click();
    await settle();

    expect(dialog().open).toBe(false);
    expect(one<HTMLInputElement>('#leave-from')!.value).toBe(TODAY);
  });

  it('a past "from" refused by the server (422) goes on the field', async () => {
    await open();
    await type('leave-from', TODAY);
    await type('leave-to', TODAY);
    await submit();
    flushProblem(http.expectOne((r) => r.method === 'POST'), 422, 'error.doctor.leave_in_past');
    await settle();

    expect(text('#leave-from-error')).toBe(ar.error.doctor.leave_in_past);
  });

  it('removes a day with a toast, also when it was already gone (404)', async () => {
    await open(managerOf(1), ['2026-07-10', '2026-07-11']);

    all<HTMLButtonElement>('.leave-remove')[0].click();
    await settle();
    http.expectOne({ method: 'DELETE', url: `${LEAVE_URL}/2026-07-10` }).flush(null);
    await settle();
    answerList(['2026-07-11']);
    await settle();
    expect(toastKeys()).toContain('doctors.flash.leave_removed');

    all<HTMLButtonElement>('.leave-remove')[0].click();
    await settle();
    flushProblem(http.expectOne({ method: 'DELETE', url: `${LEAVE_URL}/2026-07-11` }), 404, 'error.doctor.leave_day_not_found');
    await settle();
    answerList([]);
    await settle();
    expect(text('#leave-none')).toBe(dar.leave.none);
  });

  it('a refused removal stays in its row', async () => {
    await open();

    one<HTMLButtonElement>('.leave-remove')!.click();
    await settle();
    flushProblem(http.expectOne({ method: 'DELETE', url: `${LEAVE_URL}/2026-07-10` }), 422, 'error.doctor.leave_in_past');
    await settle();

    expect(text('li[data-date="2026-07-10"] [role="alert"]')).toBe(ar.error.doctor.leave_in_past);
  });
});
