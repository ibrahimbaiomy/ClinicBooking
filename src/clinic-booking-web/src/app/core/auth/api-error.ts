import { HttpErrorResponse } from '@angular/common/http';

/** Front-end keys for failures the API never reports (network) or reports unreadably. */
export const NETWORK_ERROR_KEY = 'error.network';
export const UNEXPECTED_ERROR_KEY = 'error.unexpected';
export const VALIDATION_INVALID_KEY = 'error.validation.invalid';

const KEY_PATTERN = /^error(?:\.[a-z0-9_]+)+$/;

export interface ApiError {
  kind: 'api' | 'network';
  status: number;
  /** A translation key, always well-formed: server text is never shown (D26). */
  key: string;
  /** Field name (as the API sends it) to translation keys. */
  fieldErrors: Record<string, string[]>;
  correlationId: string | null;
  retryAfterSeconds: number | null;
  /**
   * Working-hours 422s (D61, D62): the index, in the request that was sent, of the period the rule
   * names; null when the response names none.
   */
  periodIndex: number | null;
  /** The other clinic an overlapping period collides with (its id), or null. */
  conflictingClinicId: number | null;
  /** The duplicate-phone 409 (D63): how many live patients already have the phone, or null. */
  matchCount: number | null;
  /**
   * Up to five of them, sent only to a caller who may read patients; empty otherwise. Personal data: shown on
   * screen, never logged or stored.
   */
  matches: PhoneMatch[];
  /**
   * A confirm-and-cancel 409 or the stranded-hours 422 (D66): how many upcoming appointments are concerned, or
   * null.
   */
  appointmentCount: number | null;
  /**
   * The patient-overlap 409 (D66): the overlapping appointments in clinics the caller may read; empty otherwise
   * (`matchCount` still counts them all).
   */
  overlaps: OverlapMatch[];
}

/** A named thing the API sends with an id and both names (a doctor or a clinic). */
export interface NamedRef {
  id: string;
  nameAr: string;
  nameEn: string;
}

/** Another appointment of the patient at an overlapping time (D66). */
export interface OverlapMatch {
  startUtc: string;
  endUtc: string;
  doctor: NamedRef;
  clinic: NamedRef;
}

/** A patient that already has the phone being saved (D63). */
export interface PhoneMatch {
  id: string;
  name: string;
  phone: string;
}

export function isErrorKey(value: unknown): value is string {
  return typeof value === 'string' && KEY_PATTERN.test(value);
}

/** The single place a ProblemDetails response is read (D52). Never throws. */
export function parseApiError(error: unknown): ApiError {
  if (!(error instanceof HttpErrorResponse)) {
    return build('api', 0, UNEXPECTED_ERROR_KEY);
  }

  if (error.status === 0) {
    return build('network', 0, NETWORK_ERROR_KEY);
  }

  const body: unknown = error.error;
  const problem = isRecord(body) ? body : {};
  const result = build('api', error.status, isErrorKey(problem['title']) ? problem['title'] : UNEXPECTED_ERROR_KEY);

  result.correlationId = typeof problem['correlationId'] === 'string' ? problem['correlationId'] : null;
  result.retryAfterSeconds = parseRetryAfter(error.headers.get('Retry-After'));
  result.periodIndex = readCount(problem['periodIndex']);
  result.conflictingClinicId = readCount(problem['conflictingClinicId']);
  result.matchCount = readCount(problem['matchCount']);
  result.matches = readMatches(problem['matches']);
  result.overlaps = readOverlaps(problem['matches']);
  result.appointmentCount = readCount(problem['appointmentCount']);

  const errors = problem['errors'];
  if (isRecord(errors)) {
    for (const [field, messages] of Object.entries(errors)) {
      const list = Array.isArray(messages) ? messages : [];
      result.fieldErrors[field] = list.map((m) => (isErrorKey(m) ? m : VALIDATION_INVALID_KEY));
    }
  }

  return result;
}

function build(kind: ApiError['kind'], status: number, key: string): ApiError {
  return {
    kind,
    status,
    key,
    fieldErrors: {},
    correlationId: null,
    retryAfterSeconds: null,
    periodIndex: null,
    conflictingClinicId: null,
    matchCount: null,
    matches: [],
    appointmentCount: null,
    overlaps: [],
  };
}

/** Well-formed matches only (an id, a name, a phone); anything else is dropped. */
function readMatches(value: unknown): PhoneMatch[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item: unknown) => {
    if (!isRecord(item)) return [];
    const id = readCount(item['id']);
    const { name, phone } = item;
    return id !== null && typeof name === 'string' && typeof phone === 'string' ? [{ id: String(id), name, phone }] : [];
  });
}

/** Well-formed overlaps only (two instants, a doctor and a clinic); a phone match is not one and is dropped. */
function readOverlaps(value: unknown): OverlapMatch[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item: unknown) => {
    if (!isRecord(item)) return [];
    const { startUtc, endUtc } = item;
    const doctor = readNamed(item['doctor']);
    const clinic = readNamed(item['clinic']);
    return typeof startUtc === 'string' && typeof endUtc === 'string' && doctor !== null && clinic !== null
      ? [{ startUtc, endUtc, doctor, clinic }]
      : [];
  });
}

function readNamed(value: unknown): NamedRef | null {
  if (!isRecord(value)) return null;
  const id = readCount(value['id']);
  const { nameAr, nameEn } = value;
  return id !== null && typeof nameAr === 'string' && typeof nameEn === 'string' ? { id: String(id), nameAr, nameEn } : null;
}

/** A non-negative safe integer, sent as a number or (int64) as a digit string; anything else is absent. */
function readCount(value: unknown): number | null {
  const parsed =
    typeof value === 'number' ? value : typeof value === 'string' && /^\d{1,16}$/.test(value) ? Number(value) : NaN;
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Only the delay-seconds form; an HTTP-date (never sent by this API) counts as absent. */
function parseRetryAfter(header: string | null): number | null {
  if (header === null || !/^\d{1,9}$/.test(header.trim())) {
    return null;
  }
  return Number(header.trim());
}

/**
 * The reference to quote to support, shown only for failures nobody can explain to the user (D52): an
 * unexpected or network error. A failure with its own key never shows one.
 */
export function supportReference(error: ApiError): string | null {
  return error.key === UNEXPECTED_ERROR_KEY || error.key === NETWORK_ERROR_KEY ? error.correlationId : null;
}
