import { describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';

import {
  activitiesPerYear,
  activitiesPerYearByStatus,
  activityDuration,
  activityStart,
  activityStatus,
  isActivityStatus,
  toReadableCase,
  workOrderOf,
} from './activity';
import type { ActivityInfo } from './models';

const NOW = Date.UTC(2026, 10, 27, 12);

describe(activityStatus.name, () => {
  it('is completed when the activity has an end time', () => {
    expect(activityStatus(activity({ startTime: '2026-01-01', endTime: '2026-01-02' }), NOW)).toBe('completed');
  });

  it('is planned when it has no end and starts in the future', () => {
    expect(activityStatus(activity({ scheduledStartTime: '2027-01-01' }), NOW)).toBe('planned');
  });

  it('has no end date when it started in the past or has no dates', () => {
    expect(activityStatus(activity({ startTime: '2026-01-01' }), NOW)).toBe('no-end-date');
    expect(activityStatus(activity({}), NOW)).toBe('no-end-date');
  });
});

describe(activityStart.name, () => {
  it('prefers the actual start and falls back to the scheduled start', () => {
    expect(activityStart(activity({ startTime: '2026-01-01T00:00:00Z', scheduledStartTime: '2026-02-01' }))).toBe(
      Date.UTC(2026, 0, 1)
    );
    expect(activityStart(activity({ scheduledStartTime: '2026-02-01T00:00:00Z' }))).toBe(Date.UTC(2026, 1, 1));
  });

  it('ignores invalid dates', () => {
    expect(activityStart(activity({ startTime: 'not a date' }))).toBeUndefined();
  });
});

describe(activityDuration.name, () => {
  it('is the time between start and end', () => {
    expect(activityDuration(activity({ startTime: '2026-01-01T00:00:00Z', endTime: '2026-01-03T00:00:00Z' }))).toBe(
      2 * 24 * 60 * 60 * 1000
    );
  });

  it('is undefined without both dates or when the end comes first', () => {
    expect(activityDuration(activity({ startTime: '2026-01-01' }))).toBeUndefined();
    expect(activityDuration(activity({ startTime: '2026-01-03', endTime: '2026-01-01' }))).toBeUndefined();
  });
});

describe(workOrderOf.name, () => {
  it('reads the order number from the description', () => {
    expect(workOrderOf(activity({ description: 'FAO-154444 - HIGH - PH 1STSTGCOMP SUCTION', sourceId: 'WMT:1' }))).toBe(
      'FAO-154444'
    );
  });

  it('falls back to the name, then the source ID', () => {
    expect(workOrderOf(activity({ name: 'WO-12345 Replace seal' }))).toBe('WO-12345');
    expect(workOrderOf(activity({ sourceId: 'WMT:23-TT-92532' }))).toBe('WMT:23-TT-92532');
    expect(workOrderOf(activity({}))).toBeUndefined();
  });
});

describe(toReadableCase.name, () => {
  it('converts all-caps text to sentence case, keeping tags and short abbreviations', () => {
    expect(toReadableCase('REPLACEMENT - PH 1ST STAGE COMPRESSOR SUCTION 23-TT-92532')).toBe(
      'Replacement - PH 1ST stage compressor suction 23-TT-92532'
    );
  });

  it('leaves mixed-case text and text without letters alone', () => {
    expect(toReadableCase('Annual sampling assessment')).toBe('Annual sampling assessment');
    expect(toReadableCase('123 456')).toBe('123 456');
  });
});

describe(activitiesPerYear.name, () => {
  it('counts activities per year up to the current year, including empty years', () => {
    const times = [Date.UTC(2023, 2, 1), Date.UTC(2023, 5, 1), Date.UTC(2025, 0, 1)];
    expect(activitiesPerYear(times, NOW)).toEqual([
      { year: 2023, count: 2 },
      { year: 2024, count: 0 },
      { year: 2025, count: 1 },
      { year: 2026, count: 0 },
    ]);
  });

  it('keeps only the most recent years', () => {
    const buckets = activitiesPerYear([Date.UTC(2000, 0, 1)], NOW, 3);
    expect(buckets.map((bucket) => bucket.year)).toEqual([2024, 2025, 2026]);
  });

  it('is empty without activities', () => {
    expect(activitiesPerYear([], NOW)).toEqual([]);
  });
});

describe(activitiesPerYearByStatus.name, () => {
  it('splits each year by status and skips undated activities', () => {
    const buckets = activitiesPerYearByStatus(
      [
        activity({ startTime: '2025-02-01T00:00:00Z', endTime: '2025-02-02T00:00:00Z' }),
        activity({ startTime: '2025-06-01T00:00:00Z' }),
        activity({ scheduledStartTime: '2027-01-01T00:00:00Z' }),
        activity({}),
      ],
      NOW
    );

    expect(buckets).toEqual([
      { year: 2025, total: 2, completed: 1, planned: 0, 'no-end-date': 1 },
      { year: 2026, total: 0, completed: 0, planned: 0, 'no-end-date': 0 },
      { year: 2027, total: 1, completed: 0, planned: 1, 'no-end-date': 0 },
    ]);
  });
});

describe(isActivityStatus.name, () => {
  it('accepts only known statuses', () => {
    expect(isActivityStatus('planned')).toBe(true);
    expect(isActivityStatus('open')).toBe(false);
  });
});

function activity(fields: Partial<ActivityInfo>): ActivityInfo {
  return { ref: ref('activity'), name: 'Activity', ...fields };
}
