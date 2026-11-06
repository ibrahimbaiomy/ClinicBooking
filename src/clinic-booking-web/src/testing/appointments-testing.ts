import { Appointment } from '../api/appointments-api';
import { CurrentUser } from '../api/auth-api';
import { CLINICS } from './doctors-testing';

export const APPOINTMENTS_URL = '/api/appointments';

export const ALL_APPOINTMENT_PERMISSIONS = [
  'appointments.read',
  'appointments.book',
  'appointments.reschedule',
  'appointments.cancel',
  'appointments.record',
];

/** The /me clinic grants: the given clinic-scoped permissions in each given clinic (names from CLINICS). */
export const grantsIn = (clinicIds: number[], permissions: string[]): Partial<CurrentUser> => ({
  clinicPermissions: clinicIds.map((id) => {
    const clinic = CLINICS.find((c) => c.id === id) ?? { id, nameAr: `عيادة ${id}`, nameEn: `Clinic ${id}` };
    return { clinicId: id, clinicNameAr: clinic.nameAr, clinicNameEn: clinic.nameEn, permissions };
  }),
});

/** An appointment as the API returns it; the defaults: booked, Nile Clinic, Dr Ahmed, patient Sara (D66). */
export const appointment = (reference: string, startUtc: string, extras: Partial<Appointment> = {}): Appointment => ({
  bookingReference: reference,
  status: 'booked',
  startUtc,
  endUtc: new Date(Date.parse(startUtc) + 20 * 60_000).toISOString(),
  doctor: { id: 7, nameAr: 'أحمد علي', nameEn: 'Ahmed Ali', isDeleted: false },
  clinic: { id: 1, nameAr: 'عيادة النيل', nameEn: 'Nile Clinic' },
  patient: { id: 3, name: 'سارة محمود', phone: '+201012345678', isDeleted: false },
  createdAt: '2026-06-01T08:00:00Z',
  updatedAt: null,
  rowVersion: 'AAAAAAAAB9E=',
  ...extras,
});
