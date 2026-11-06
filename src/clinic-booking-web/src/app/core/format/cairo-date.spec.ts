import { addDays, cairoDateOf, daysInRange, isIsoDate } from './cairo-date';

describe('Cairo calendar dates (D12, D67)', () => {
  it('the Cairo date around midnight is not the UTC date', () => {
    // Summer (+3): 21:00 UTC is already the next day in Cairo; 20:59 is not.
    expect(cairoDateOf(new Date('2026-07-01T21:00:00Z'))).toBe('2026-07-02');
    expect(cairoDateOf(new Date('2026-07-01T20:59:00Z'))).toBe('2026-07-01');
    // Winter (+2).
    expect(cairoDateOf(new Date('2026-12-01T22:00:00Z'))).toBe('2026-12-02');
    expect(cairoDateOf('2026-12-01T21:59:00+00:00')).toBe('2026-12-01');
  });

  it('adds days across months, years and the daylight-saving switches', () => {
    expect(addDays('2026-07-31', 1)).toBe('2026-08-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2026-04-23', 1)).toBe('2026-04-24');
    expect(addDays('2026-10-29', 1)).toBe('2026-10-30');
  });

  it('counts days with both ends included', () => {
    expect(daysInRange('2026-07-01', '2026-07-01')).toBe(1);
    expect(daysInRange('2026-07-01', '2026-08-29')).toBe(60);
    expect(daysInRange('2026-07-02', '2026-07-01')).toBe(0);
  });

  it('accepts only real calendar dates', () => {
    expect(isIsoDate('2026-07-01')).toBe(true);
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('2026-7-1')).toBe(false);
    expect(isIsoDate(null)).toBe(false);
  });
});
