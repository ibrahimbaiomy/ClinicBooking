import { Appointment } from '../../../api/appointments-api';
import { ClinicPermissions } from '../../core/auth/permissions';
import { Language } from '../../core/i18n/language';
import { byUiName, uiName } from '../doctors/doctor-view';

/** The six characters a booking reference is made of (D66): no 0/O and no 1/I/L. */
const REFERENCE = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/;

/**
 * A typed reference in its stored form (trimmed, upper case), or null when it cannot be one (D66): a malformed
 * reference is "not found" without asking the server.
 */
export function normalizeReference(value: string): string | null {
  const upper = value.trim().toUpperCase();
  return REFERENCE.test(upper) ? upper : null;
}

/** The status in words (never colour alone, D67). */
export const STATUS_KEYS: Readonly<Record<string, string>> = {
  booked: 'appointments.status.booked',
  completed: 'appointments.status.completed',
  cancelled: 'appointments.status.cancelled',
  noShow: 'appointments.status.no_show',
};

export const statusKey = (status: string): string => STATUS_KEYS[status] ?? 'appointments.status.unknown';

/** Something that can answer `canIn` (the session), so these rules stay testable without one. */
interface ClinicGrants {
  canIn(permission: string, clinicId: number | string): boolean;
}

/** Which actions a user may take on an appointment now: permission in its clinic and its state (UX only, D67). */
export interface AppointmentActions {
  reschedule: boolean;
  cancel: boolean;
  record: boolean;
}

/**
 * Reschedule and Cancel: booked and not started; Completed and No-show: booked and started (D66). "Started" uses
 * the browser clock: the API decides with its own.
 */
export function actionsFor(grants: ClinicGrants, appointment: Appointment, now: number = Date.now()): AppointmentActions {
  const clinicId = appointment.clinic.id;
  const booked = appointment.status === 'booked';
  const started = Date.parse(appointment.startUtc) <= now;
  return {
    reschedule: booked && !started && grants.canIn(ClinicPermissions.AppointmentsReschedule, clinicId),
    cancel: booked && !started && grants.canIn(ClinicPermissions.AppointmentsCancel, clinicId),
    record: booked && started && grants.canIn(ClinicPermissions.AppointmentsRecord, clinicId),
  };
}

export interface ClinicChoice {
  id: string;
  label: string;
}

/** A user's clinic grants as the session holds them (GET /api/auth/me). */
interface Grant {
  clinicId: number | string;
  clinicNameAr: string;
  clinicNameEn: string;
  permissions: readonly string[];
}

/** The clinics where the user holds `permission`, by name in the UI language (every clinic selector, D67). */
export function clinicsWith(grants: readonly Grant[], permission: string, language: Language): ClinicChoice[] {
  const held = grants
    .filter((grant) => grant.permissions.includes(permission))
    .map((grant) => ({ id: String(grant.clinicId), nameAr: grant.clinicNameAr, nameEn: grant.clinicNameEn }));
  return byUiName(held, language).map((clinic) => ({ id: clinic.id, label: uiName(clinic, language) }));
}
