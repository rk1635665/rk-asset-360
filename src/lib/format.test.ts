import { describe, expect, it } from 'vitest';

import {
  errorMessage,
  formatAxisTime,
  formatCount,
  formatDate,
  formatDateRange,
  formatDateTime,
  formatDuration,
  formatRelativeTime,
  formatValue,
} from './format';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const NOW = Date.UTC(2026, 10, 27, 12);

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

describe('formatDate', () => {
  it('formats the day without the time of day', () => {
    const text = formatDate('2026-03-01T10:30:00.000Z');
    expect(text).toMatch(/2026/);
    expect(text).not.toMatch(/30/);
    expect(formatDate(undefined)).toBe('—');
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

describe('formatAxisTime', () => {
  it('rejects invalid times', () => {
    expect(formatAxisTime(Number.NaN, DAY_MS)).toBe('—');
  });

  it('switches from time of day to date for windows longer than two days', () => {
    expect(formatAxisTime(NOW, DAY_MS)).not.toBe(formatAxisTime(NOW, 30 * DAY_MS));
  });
});

describe('formatRelativeTime', () => {
  it('describes hours, days, months and years', () => {
    expect(formatRelativeTime(NOW, NOW)).toBe('just now');
    expect(formatRelativeTime(NOW - 3 * HOUR_MS, NOW)).toMatch(/3 hours ago/);
    expect(formatRelativeTime(NOW - 3 * DAY_MS, NOW)).toMatch(/3 days ago/);
    expect(formatRelativeTime(NOW - 90 * DAY_MS, NOW)).toMatch(/3 months ago/);
    expect(formatRelativeTime(NOW - 2 * 365 * DAY_MS, NOW)).toMatch(/2 years ago/);
    expect(formatRelativeTime(Number.NaN, NOW)).toBe('—');
  });
});

describe('formatDuration', () => {
  it('uses minutes, hours or days', () => {
    expect(formatDuration(20 * 60_000)).toBe('20 min');
    expect(formatDuration(5 * HOUR_MS)).toBe('5 h');
    expect(formatDuration(3 * DAY_MS)).toBe('3 d');
  });

  it('returns an em dash when unknown', () => {
    expect(formatDuration(undefined)).toBe('—');
    expect(formatDuration(-1)).toBe('—');
  });
});

describe('formatCount', () => {
  it('adds a plus when the read was truncated', () => {
    expect(formatCount(12)).toBe('12');
    expect(formatCount(1000, true)).toBe(`${(1000).toLocaleString()}+`);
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
