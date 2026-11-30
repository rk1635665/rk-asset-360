import { activityStart } from '@/domain/activity';
import { isStale } from '@/domain/freshness';
import type { InstanceRef } from '@/domain/instance';
import { formatCount, formatDate, formatRelativeTime } from '@/lib/format';
import type { DialogId } from '@/state/viewState';
import { useAssetViewState } from '@/state/viewStateContext';

import {
  useActivitiesQuery,
  useActivityCountQuery,
  useAssetQuery,
  useEquipmentQuery,
  useFilesQuery,
  useLatestValuesQuery,
  useRelatedFilesQuery,
  useTimeSeriesListQuery,
} from './queries';
import { useViewModelSettings } from './settings';

export type KpiId = 'last-data' | 'series' | 'activities' | 'last-maintenance' | 'equipment' | 'documents';

export type KpiTile = {
  id: KpiId;
  label: string;
  status: 'loading' | 'error' | 'ready';
  value: string;
  detail?: string;
  /** The figure needs attention (stale data). Shown with the warning status colour. */
  isWarning: boolean;
  /** The detail dialog the tile opens. */
  dialog: DialogId;
};

export type AssetKpisViewModel = { tiles: KpiTile[]; open: (dialog: DialogId) => void };

type QueryState = { isPending: boolean; isError: boolean };

const SETTLED: QueryState = { isPending: false, isError: false };

function tileStatus(...queries: QueryState[]): KpiTile['status'] {
  if (queries.some((query) => query.isError)) return 'error';
  if (queries.some((query) => query.isPending)) return 'loading';
  return 'ready';
}

/**
 * Key figures above the panels (FR-020). Every read is shared with a panel,
 * so the strip adds one request of its own: the exact activity count.
 */
export function useAssetKpisViewModel(asset: InstanceRef): AssetKpisViewModel {
  const { now } = useViewModelSettings();
  const { openDialog } = useAssetViewState();
  const currentTime = now();

  const series = useTimeSeriesListQuery(asset);
  const seriesItems = series.data?.items ?? [];
  const latest = useLatestValuesQuery(seriesItems.map((item) => item.ref));
  const activities = useActivitiesQuery(asset);
  const activityCount = useActivityCountQuery(asset);
  const equipment = useEquipmentQuery(asset);
  const files = useFilesQuery(asset);
  const details = useAssetQuery(asset);
  const linkedFiles = files.data?.items.length ?? 0;
  const related = useRelatedFilesQuery(asset, details.data?.name, files.isSuccess && linkedFiles === 0);

  let lastDataAt: number | undefined;
  for (const value of latest.data?.values() ?? []) {
    if (lastDataAt === undefined || value.timestamp > lastDataAt) lastDataAt = value.timestamp;
  }
  // Without series there is no latest-value query; the tile is simply empty.
  const latestState = seriesItems.length > 0 ? latest : SETTLED;

  const lastMaintenance = (activities.data?.items ?? [])
    .map((activity) => activityStart(activity))
    .filter((start): start is number => start !== undefined && start <= currentTime)
    .reduce<number | undefined>(
      (newest, start) => (newest === undefined || start > newest ? start : newest),
      undefined
    );

  const numericCount = seriesItems.filter((item) => item.type === 'numeric').length;

  // Nothing linked: count the documents that mention the asset instead, and say so.
  const relatedCount = related.data?.length ?? 0;
  const showsRelated = files.isSuccess && linkedFiles === 0 && relatedCount > 0;
  const relatedState =
    files.isSuccess && linkedFiles === 0 && related.isFetching ? { isPending: true, isError: false } : SETTLED;

  return {
    open: openDialog,
    tiles: [
      {
        id: 'last-data',
        label: 'Last data point',
        status: tileStatus(series, latestState),
        value: formatDate(lastDataAt),
        detail: lastDataAt === undefined ? 'No sensor data' : formatRelativeTime(lastDataAt, currentTime),
        isWarning: seriesItems.length > 0 && isStale(lastDataAt, currentTime),
        dialog: 'trends',
      },
      {
        id: 'series',
        label: 'Time series',
        status: tileStatus(series),
        value: formatCount(seriesItems.length, series.data?.isTruncated),
        detail: `${numericCount} numeric`,
        isWarning: false,
        dialog: 'trends',
      },
      {
        id: 'activities',
        label: 'Activities',
        status: tileStatus(activityCount),
        value: formatCount(activityCount.data ?? 0),
        detail: 'Linked in CDF',
        isWarning: false,
        dialog: 'activities',
      },
      {
        id: 'last-maintenance',
        label: 'Last maintenance',
        status: tileStatus(activities),
        value: formatDate(lastMaintenance),
        detail: lastMaintenance === undefined ? 'No past activity' : formatRelativeTime(lastMaintenance, currentTime),
        isWarning: false,
        dialog: 'activities',
      },
      {
        id: 'equipment',
        label: 'Equipment',
        status: tileStatus(equipment),
        value: formatCount(equipment.data?.items.length ?? 0, equipment.data?.isTruncated),
        detail: 'Installed items',
        isWarning: false,
        dialog: 'equipment',
      },
      {
        id: 'documents',
        label: 'Documents',
        status: tileStatus(files, relatedState),
        value: showsRelated ? formatCount(relatedCount) : formatCount(linkedFiles, files.data?.isTruncated),
        detail: showsRelated ? 'Possibly related · none linked' : 'Linked files',
        isWarning: false,
        dialog: 'files',
      },
    ],
  };
}
