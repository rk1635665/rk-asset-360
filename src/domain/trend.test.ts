import { describe, expect, it } from 'vitest';

import { summarizeTrend } from './trend';

describe('summarizeTrend', () => {
  it('returns the range min/max and the latest average', () => {
    const summary = summarizeTrend([
      { timestamp: 2, average: 5, min: 4, max: 6 },
      { timestamp: 1, average: 3, min: 1, max: 9 },
    ]);

    expect(summary).toEqual({ latest: 5, min: 1, max: 9 });
  });

  it('falls back to the average when min/max are missing', () => {
    expect(summarizeTrend([{ timestamp: 1, average: 7 }])).toEqual({ latest: 7, min: 7, max: 7 });
  });

  it('returns an empty summary when there are no values', () => {
    expect(summarizeTrend([])).toEqual({ latest: undefined, min: undefined, max: undefined });
    expect(summarizeTrend([{ timestamp: 1 }])).toEqual({ latest: undefined, min: undefined, max: undefined });
  });
});
