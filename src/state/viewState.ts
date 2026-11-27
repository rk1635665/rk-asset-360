import { isInstanceRef } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import { DEFAULT_TIME_RANGE, isTimeRange } from '@/domain/timeRange';
import type { TimeRange } from '@/domain/timeRange';

export type PanelId = 'all' | 'trends' | 'activities' | 'equipment' | 'files';

export const PANEL_OPTIONS: readonly { value: PanelId; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'trends', label: 'Trends' },
  { value: 'activities', label: 'Activities' },
  { value: 'equipment', label: 'Equipment' },
  { value: 'files', label: 'Documents' },
];

/** Everything that drives what the user sees; synced to the host URL (FR-017). */
export type AssetViewState = {
  asset: InstanceRef | null;
  range: TimeRange;
  panel: PanelId;
  query: string;
  file: InstanceRef | null;
};

export const DEFAULT_VIEW_STATE: AssetViewState = {
  asset: null,
  range: DEFAULT_TIME_RANGE,
  panel: 'all',
  query: '',
  file: null,
};

export function isPanelId(value: unknown): value is PanelId {
  return PANEL_OPTIONS.some((option) => option.value === value);
}

function readField(source: object, key: keyof AssetViewState): unknown {
  return key in source ? Reflect.get(source, key) : undefined;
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
  const panel = readField(parsed, 'panel');
  const query = readField(parsed, 'query');
  const file = readField(parsed, 'file');
  const restoredAsset = isInstanceRef(asset) ? { space: asset.space, externalId: asset.externalId } : null;

  return {
    asset: restoredAsset,
    range: isTimeRange(range) ? range : DEFAULT_VIEW_STATE.range,
    panel: isPanelId(panel) ? panel : DEFAULT_VIEW_STATE.panel,
    query: typeof query === 'string' ? query : DEFAULT_VIEW_STATE.query,
    // A file only makes sense together with the asset it belongs to.
    file: restoredAsset && isInstanceRef(file) ? { space: file.space, externalId: file.externalId } : null,
  };
}

export function serializeViewState(state: AssetViewState): string {
  return JSON.stringify({
    asset: state.asset,
    range: state.range,
    panel: state.panel,
    query: state.query,
    file: state.file,
  });
}
