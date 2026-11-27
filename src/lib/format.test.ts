import { describe, expect, it } from 'vitest';

import { errorMessage, formatDateRange, formatDateTime, formatShortDate, formatValue } from './format';

describe('formatDateTime', () => {
  it('formats ISO strings and epoch milliseconds', () => {
    expect(formatDateTime('2026-03-01T10:00:00.000Z')).toMatch(/2026/);
    expect(formatDateTime(Date.UTC(2026, 2, 1))).toMatch(/2026/);
  });

  it('returns an em dash for missing or invalid values', () => {
    expect(formatDateTime(undefined)).toBe('—');
    expect(formatDateTime('not a date')).toBe('—');
  });
});

describe('formatDateRange', () => {
  it('says "no end date" rather than claiming the work is ongoing', () => {
    expect(formatDateRange({ start: '2026-03-01T10:00:00.000Z' })).toMatch(/no end date$/);
  });

  it('shows both ends when present', () => {
    expect(formatDateRange({ start: '2026-03-01T10:00:00.000Z', end: '2026-03-02T10:00:00.000Z' })).toContain('–');
  });

  it('returns an em dash when neither end is known', () => {
    expect(formatDateRange({})).toBe('—');
  });
});

describe('formatShortDate', () => {
  it('formats valid times and rejects invalid ones', () => {
    expect(formatShortDate(Date.UTC(2026, 2, 1))).not.toBe('—');
    expect(formatShortDate(Number.NaN)).toBe('—');
  });
});

describe('formatValue', () => {
  it('rounds numbers to two decimals and appends the unit', () => {
    expect(formatValue(3.14159, 'bar')).toBe(`${(3.14).toLocaleString()} bar`);
  });

  it('keeps string values as they are', () => {
    expect(formatValue('OPEN')).toBe('OPEN');
  });

  it('returns an em dash when there is no value', () => {
    expect(formatValue(undefined, 'bar')).toBe('—');
  });
});

describe('errorMessage', () => {
  it('uses the error message when there is one', () => {
    expect(errorMessage(new Error('Forbidden'))).toBe('Forbidden');
  });

  it('falls back to a generic message', () => {
    expect(errorMessage('boom')).toBe('Something went wrong.');
    expect(errorMessage(new Error(''))).toBe('Something went wrong.');
  });
});
