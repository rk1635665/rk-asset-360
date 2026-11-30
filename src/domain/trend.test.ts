import { describe, expect, it } from 'vitest';

import { summarizeTrend } from './trend';

describe('summarizeTrend', () => {
  it('returns the range, when the extremes happened, the mean and the change over the period', () => {
    const summary = summarizeTrend([
      { timestamp: 2, average: 5, min: 4, max: 6 },
      { timestamp: 1, average: 3, min: 1, max: 9 },
    ]);

    expect(summary).toEqual({
      latest: 5,
      min: 1,
      max: 9,
      minAt: 1,
      maxAt: 1,
      average: 4,
      change: 2,
      changePercent: (2 / 3) * 100,
      pointCount: 2,
    });
  });

  it('falls back to the average when min/max are missing', () => {
    expect(summarizeTrend([{ timestamp: 1, average: 7 }])).toMatchObject({ latest: 7, min: 7, max: 7, change: 0 });
  });

  it('leaves the percentage out when the period starts at zero', () => {
    const summary = summarizeTrend([
      { timestamp: 1, average: 0 },
      { timestamp: 2, average: 4 },
    ]);
    expect(summary.change).toBe(4);
    expect(summary.changePercent).toBeUndefined();
  });

  it('returns an empty summary when there are no values', () => {
    expect(summarizeTrend([])).toMatchObject({ latest: undefined, min: undefined, max: undefined, pointCount: 0 });
    expect(summarizeTrend([{ timestamp: 1 }])).toMatchObject({ latest: undefined, average: undefined, pointCount: 0 });
  });
});
