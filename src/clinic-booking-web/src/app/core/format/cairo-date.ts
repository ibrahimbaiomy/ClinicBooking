/**
 * Cairo calendar dates as "YYYY-MM-DD" (D12, D66, D67). The browser clock is only a hint for pickers and
 * defaults: the API decides every rule against its own clock.
 */
const CAIRO_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Cairo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** The Cairo calendar date of an instant (now by default). */
export function cairoDateOf(instant: Date | string = new Date()): string {
  return CAIRO_DAY.format(typeof instant === 'string' ? new Date(instant) : instant);
}

/** A real calendar date in the "YYYY-MM-DD" form (not 2026-02-30). */
export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = ISO_DATE.exec(value);
  if (match === null) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** A calendar date moved by whole days (no time zone involved: calendar arithmetic). */
export function addDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/** How many days from `from` to `to`, both included (1 for the same day; 0 or less when `to` is earlier). */
export function daysInRange(from: string, to: string): number {
  const toTime = (date: string) => {
    const [year, month, day] = date.split('-').map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((toTime(to) - toTime(from)) / 86_400_000) + 1;
}
