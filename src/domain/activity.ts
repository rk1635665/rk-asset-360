import type { ActivityInfo } from './models';

/**
 * - completed: has an end time
 * - planned: no end time and its start is in the future
 * - no-end-date: no end time and it started in the past (or has no dates);
 *   CDF can't tell whether that work is still open, so the UI doesn't claim it is.
 */
export type ActivityStatus = 'completed' | 'planned' | 'no-end-date';

export const ACTIVITY_STATUSES: readonly ActivityStatus[] = ['completed', 'planned', 'no-end-date'];

export function isActivityStatus(value: unknown): value is ActivityStatus {
  return ACTIVITY_STATUSES.some((status) => status === value);
}

function parseTime(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const time = Date.parse(value);
  return Number.isNaN(time) ? undefined : time;
}

/** Actual start, falling back to the scheduled start; undefined when neither is a valid date. */
export function activityStart(activity: ActivityInfo): number | undefined {
  return parseTime(activity.startTime) ?? parseTime(activity.scheduledStartTime);
}

/** Actual end, falling back to the scheduled end. */
export function activityEnd(activity: ActivityInfo): number | undefined {
  return parseTime(activity.endTime) ?? parseTime(activity.scheduledEndTime);
}

export function activityStatus(activity: ActivityInfo, now: number): ActivityStatus {
  if (activity.endTime) return 'completed';
  const start = activityStart(activity);
  return start !== undefined && start > now ? 'planned' : 'no-end-date';
}

/** Elapsed time from start to end in ms; undefined unless both are known and in order. */
export function activityDuration(activity: ActivityInfo): number | undefined {
  const start = activityStart(activity);
  const end = activityEnd(activity);
  if (start === undefined || end === undefined || end < start) return undefined;
  return end - start;
}

// Work-order numbers such as "FAO-154444" or "WO-12345".
const WORK_ORDER_PATTERN = /\b[A-Z]{2,6}-\d{3,}\b/;

/**
 * The work order an activity belongs to. Source systems often put the order
 * number at the start of the description ("FAO-154444 - HIGH - …"); otherwise
 * the source ID identifies it.
 */
export function workOrderOf(activity: ActivityInfo): string | undefined {
  const match = WORK_ORDER_PATTERN.exec(activity.description ?? '') ?? WORK_ORDER_PATTERN.exec(activity.name);
  return match?.[0] ?? activity.sourceId;
}

/**
 * Turns SHOUTED source text into sentence case for easier scanning. Short
 * words and anything with digits are kept as they are, because they are
 * usually abbreviations or tags ("PH", "23-TT-92532"). Mixed-case text is left
 * untouched.
 */
export function toReadableCase(text: string): string {
  const hasLetters = /[A-Za-z]/.test(text);
  if (!hasLetters || text !== text.toUpperCase()) return text;
  let first = true;
  return text.replace(/\S+/g, (word) => {
    const keep = word.length <= 3 || /\d/.test(word);
    let result = keep ? word : word.toLowerCase();
    if (first && /[A-Za-z]/.test(word)) {
      result = result.charAt(0).toUpperCase() + result.slice(1);
      first = false;
    }
    return result;
  });
}

export type TimelineBucket = { year: number; count: number };

/** Activities per year from the first year with activity up to the current year (at most `maxYears`). */
export function activitiesPerYear(startTimes: number[], now: number, maxYears: number = 15): TimelineBucket[] {
  if (startTimes.length === 0) return [];
  const currentYear = new Date(now).getUTCFullYear();
  const years = startTimes.map((time) => new Date(time).getUTCFullYear());
  const lastYear = Math.max(currentYear, ...years);
  const firstYear = Math.max(Math.min(...years), lastYear - maxYears + 1);
  const buckets: TimelineBucket[] = [];
  for (let year = firstYear; year <= lastYear; year += 1) {
    buckets.push({ year, count: years.filter((value) => value === year).length });
  }
  return buckets;
}

export type StatusTimelineBucket = { year: number; total: number } & Record<ActivityStatus, number>;

/**
 * Activities per year split by status, from the first year with activity up
 * to the current year (at most `maxYears`). Undated activities are left out.
 */
export function activitiesPerYearByStatus(
  activities: ActivityInfo[],
  now: number,
  maxYears: number = 15
): StatusTimelineBucket[] {
  const dated = activities.flatMap((activity) => {
    const start = activityStart(activity);
    return start === undefined ? [] : [{ start, status: activityStatus(activity, now) }];
  });
  return activitiesPerYear(
    dated.map((item) => item.start),
    now,
    maxYears
  ).map(({ year }) => {
    const inYear = dated.filter((item) => new Date(item.start).getUTCFullYear() === year);
    const count = (status: ActivityStatus) => inYear.filter((item) => item.status === status).length;
    return {
      year,
      total: inYear.length,
      completed: count('completed'),
      planned: count('planned'),
      'no-end-date': count('no-end-date'),
    };
  });
}
