import { isActivityStatus } from '@/domain/activity';
import type { ActivityStatus } from '@/domain/activity';
import { isInstanceRef } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import { DEFAULT_TIME_RANGE, isTimeRange } from '@/domain/timeRange';
import type { TimeRange } from '@/domain/timeRange';

/** Detail views that open in a dialog over the overview. */
export type DialogId = 'trends' | 'activities' | 'timeline' | 'hierarchy' | 'equipment' | 'files';

export const DIALOG_IDS: readonly DialogId[] = ['trends', 'activities', 'timeline', 'hierarchy', 'equipment', 'files'];

/** Assets visited before (back) and after (forward) the current one; null is the start page. */
export type AssetHistoryEntry = InstanceRef | null;

/** Steps kept in each direction, so shared links stay short. */
export const HISTORY_LIMIT = 5;

/** Everything that drives what the user sees; synced to the host URL (FR-017). */
export type AssetViewState = {
  asset: InstanceRef | null;
  range: TimeRange;
  /** The open detail dialog, if any. */
  dialog: DialogId | null;
  query: string;
  file: InstanceRef | null;
  /** Status filter on the activities table. */
  activityFilter: ActivityFilter;
  /** In-app navigation history, newest last (FR-028). */
  back: AssetHistoryEntry[];
  forward: AssetHistoryEntry[];
};

export type ActivityFilter = ActivityStatus | 'all';

export function isActivityFilter(value: unknown): value is ActivityFilter {
  return value === 'all' || isActivityStatus(value);
}

export const DEFAULT_VIEW_STATE: AssetViewState = {
  asset: null,
  range: DEFAULT_TIME_RANGE,
  dialog: null,
  query: '',
  file: null,
  activityFilter: 'all',
  back: [],
  forward: [],
};

export function isDialogId(value: unknown): value is DialogId {
  return DIALOG_IDS.some((id) => id === value);
}

function readField(source: object, key: keyof AssetViewState): unknown {
  return key in source ? Reflect.get(source, key) : undefined;
}

function parseHistory(value: unknown): AssetHistoryEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .flatMap((entry): AssetHistoryEntry[] => {
      if (entry === null) return [null];
      return isInstanceRef(entry) ? [{ space: entry.space, externalId: entry.externalId }] : [];
    })
    .slice(-HISTORY_LIMIT);
}

function sameEntry(a: AssetHistoryEntry, b: AssetHistoryEntry): boolean {
  return a === b || (a !== null && b !== null && a.space === b.space && a.externalId === b.externalId);
}

/** What changes when the user moves to another asset: per-asset state resets. */
function showAsset(state: AssetViewState, asset: AssetHistoryEntry): AssetViewState {
  return { ...state, asset, file: null, query: '', activityFilter: 'all', dialog: null };
}

/** Opens an asset (or the start page with null) and records where the user came from. */
export function navigateTo(state: AssetViewState, asset: AssetHistoryEntry): AssetViewState {
  if (sameEntry(state.asset, asset)) return { ...state, query: '' };
  return { ...showAsset(state, asset), back: [...state.back, state.asset].slice(-HISTORY_LIMIT), forward: [] };
}

/** Returns to the previous asset, like the browser's Back button. */
export function goBack(state: AssetViewState): AssetViewState {
  if (state.back.length === 0) return state;
  const previous = state.back[state.back.length - 1];
  return {
    ...showAsset(state, previous),
    back: state.back.slice(0, -1),
    forward: [state.asset, ...state.forward].slice(0, HISTORY_LIMIT),
  };
}

/** Undoes a Back. */
export function goForward(state: AssetViewState): AssetViewState {
  if (state.forward.length === 0) return state;
  const [next, ...rest] = state.forward;
  return { ...showAsset(state, next), back: [...state.back, state.asset].slice(-HISTORY_LIMIT), forward: rest };
}

/** Restores state from the host's initialState string; invalid fields fall back to defaults. */
export function parseViewState(raw: string | undefined): AssetViewState {
  if (!raw) return DEFAULT_VIEW_STATE;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return DEFAULT_VIEW_STATE;
  }
  if (typeof parsed !== 'object' || parsed === null) return DEFAULT_VIEW_STATE;

  const asset = readField(parsed, 'asset');
  const range = readField(parsed, 'range');
  const dialog = readField(parsed, 'dialog');
  const query = readField(parsed, 'query');
  const file = readField(parsed, 'file');
  const activityFilter = readField(parsed, 'activityFilter');
  const back = readField(parsed, 'back');
  const forward = readField(parsed, 'forward');
  const restoredAsset = isInstanceRef(asset) ? { space: asset.space, externalId: asset.externalId } : null;

  return {
    asset: restoredAsset,
    range: isTimeRange(range) ? range : DEFAULT_VIEW_STATE.range,
    dialog: restoredAsset && isDialogId(dialog) ? dialog : null,
    query: typeof query === 'string' ? query : DEFAULT_VIEW_STATE.query,
    // A file only makes sense together with the asset it belongs to.
    file: restoredAsset && isInstanceRef(file) ? { space: file.space, externalId: file.externalId } : null,
    activityFilter: isActivityFilter(activityFilter) ? activityFilter : DEFAULT_VIEW_STATE.activityFilter,
    back: parseHistory(back),
    forward: parseHistory(forward),
  };
}

export function serializeViewState(state: AssetViewState): string {
  return JSON.stringify({
    asset: state.asset,
    range: state.range,
    dialog: state.dialog,
    query: state.query,
    file: state.file,
    activityFilter: state.activityFilter,
    back: state.back,
    forward: state.forward,
  });
}
