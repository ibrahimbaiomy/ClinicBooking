import { appointment } from '../../../testing/appointments-testing';
import { actionsFor, clinicsWith, normalizeReference, statusKey } from './appointment-view';

const grants = (...permissions: string[]) => ({
  canIn: (permission: string, clinicId: number | string) => Number(clinicId) === 1 && permissions.includes(permission),
});

const NOW = Date.parse('2026-07-02T08:00:00Z');

describe('appointment view rules (D66, D67)', () => {
  it('a typed reference is trimmed and upper-cased, or rejected when it cannot be one', () => {
    expect(normalizeReference(' a7k2m9 ')).toBe('A7K2M9');
    expect(normalizeReference('A7K2M')).toBeNull();
    expect(normalizeReference('A7K2M0')).toBeNull(); // zero is not in the alphabet
    expect(normalizeReference('A7K2MO')).toBeNull();
    expect(normalizeReference('A7K2MI')).toBeNull();
    expect(normalizeReference('A7K2ML')).toBeNull();
    expect(normalizeReference('')).toBeNull();
  });

  it('every status has words', () => {
    expect(['booked', 'completed', 'cancelled', 'noShow'].map(statusKey)).toEqual([
      'appointments.status.booked',
      'appointments.status.completed',
      'appointments.status.cancelled',
      'appointments.status.no_show',
    ]);
    expect(statusKey('later')).toBe('appointments.status.unknown');
  });

  it('a booked appointment not started offers Reschedule and Cancel, each by its permission', () => {
    const future = appointment('A7K2M9', '2026-07-02T09:00:00Z');

    expect(actionsFor(grants('appointments.reschedule', 'appointments.cancel', 'appointments.record'), future, NOW)).toEqual({
      reschedule: true,
      cancel: true,
      record: false,
    });
    expect(actionsFor(grants('appointments.cancel'), future, NOW)).toEqual({ reschedule: false, cancel: true, record: false });
    expect(actionsFor(grants('appointments.read'), future, NOW)).toEqual({ reschedule: false, cancel: false, record: false });
  });

  it('a booked appointment that has started (at its start time exactly) offers Completed and No-show only', () => {
    const started = appointment('A7K2M9', '2026-07-02T08:00:00Z');

    expect(actionsFor(grants('appointments.reschedule', 'appointments.cancel', 'appointments.record'), started, NOW)).toEqual({
      reschedule: false,
      cancel: false,
      record: true,
    });
  });

  it('a final status offers nothing; a permission in another clinic offers nothing', () => {
    const all = grants('appointments.reschedule', 'appointments.cancel', 'appointments.record');
    for (const status of ['completed', 'cancelled', 'noShow']) {
      expect(actionsFor(all, appointment('A7K2M9', '2026-07-01T08:00:00Z', { status }), NOW)).toEqual({
        reschedule: false,
        cancel: false,
        record: false,
      });
    }
    const elsewhere = appointment('A7K2M9', '2026-07-02T09:00:00Z', { clinic: { id: 2, nameAr: 'ب', nameEn: 'B' } });
    expect(actionsFor(all, elsewhere, NOW)).toEqual({ reschedule: false, cancel: false, record: false });
  });

  it('a clinic selector offers only the clinics with that permission, by name in the UI language', () => {
    const user = [
      { clinicId: 1, clinicNameAr: 'عيادة النيل', clinicNameEn: 'Nile Clinic', permissions: ['appointments.read'] },
      { clinicId: 2, clinicNameAr: 'عيادة النور', clinicNameEn: 'Al Noor Clinic', permissions: ['appointments.read', 'appointments.book'] },
      { clinicId: 3, clinicNameAr: 'عيادة الهرم', clinicNameEn: 'Pyramids Clinic', permissions: ['appointments.book'] },
    ];

    expect(clinicsWith(user, 'appointments.read', 'en')).toEqual([
      { id: '2', label: 'Al Noor Clinic' },
      { id: '1', label: 'Nile Clinic' },
    ]);
    expect(clinicsWith(user, 'appointments.book', 'ar').map((c) => c.id)).toEqual(['2', '3']); // النور before الهرم
  });
});
