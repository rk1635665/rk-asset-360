import { describe, expect, it } from 'vitest';

import { getTimeRangeOption, isTimeRange, TIME_RANGE_OPTIONS } from './timeRange';

describe('isTimeRange', () => {
  it.each(['24h', '7d', '30d', '90d'])('accepts %s', (value) => {
    expect(isTimeRange(value)).toBe(true);
  });

  it.each(['1y', '', 7, null])('rejects %j', (value) => {
    expect(isTimeRange(value)).toBe(false);
  });
});

describe('getTimeRangeOption', () => {
  it('returns the datapoints start and granularity for a range', () => {
    expect(getTimeRangeOption('30d')).toMatchObject({ start: '30d-ago', granularity: '6h' });
  });

  it('throws for an unknown range', () => {
    // Arrange: simulate a value that bypassed the type system (e.g. from a URL).
    const unknownRange = JSON.parse('"1y"');
    // Act / Assert
    expect(() => getTimeRangeOption(unknownRange)).toThrow('Unknown time range');
  });

  it('uses aggregates for every range', () => {
    expect(TIME_RANGE_OPTIONS.every((option) => option.granularity.length > 0)).toBe(true);
  });
});
