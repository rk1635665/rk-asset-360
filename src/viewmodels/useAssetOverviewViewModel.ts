import { useMutation } from '@tanstack/react-query';

import { activityStart } from '@/domain/activity';
import { isStale } from '@/domain/freshness';
import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { AssetDetails, LatestValue } from '@/domain/models';
import { useHostActions } from '@/host/hostActions';
import { errorMessage, formatDate } from '@/lib/format';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';
import {
  useActivitiesQuery,
  useAssetQuery,
  useLabelNamesQuery,
  useLatestValuesQuery,
  useTimeSeriesListQuery,
} from './queries';
import { useViewModelSettings } from './settings';

export { assetQueryKey } from './queries';

export type DataFreshness =
  /** Still loading, or the asset has no time series. */
  { kind: 'unknown' } | { kind: 'live'; lastDataAt: number } | { kind: 'stale'; lastDataAt?: number };

export type AssetOverviewViewModel = {
  status: PanelStatus;
  asset?: AssetDetails;
  assetClassName?: string;
  assetTypeName?: string;
  sourceName?: string;
  rootName?: string;
  freshness: DataFreshness;
  errorMessage?: string;
  retry: () => void;
  /** Opens the Fusion Atlas sidebar with a briefing request for this asset. */
  briefInAtlas: () => void;
  isBriefing: boolean;
  briefErrorMessage?: string;
};

/** Newest data point across the asset's series. */
function newestTimestamp(values: Map<string, LatestValue> | undefined): number | undefined {
  let newest: number | undefined;
  for (const value of values?.values() ?? []) {
    if (newest === undefined || value.timestamp > newest) newest = value.timestamp;
  }
  return newest;
}

/** Asset header (FR-003, FR-024): identity, metadata, data freshness and the Atlas brief. */
export function useAssetOverviewViewModel(asset: InstanceRef): AssetOverviewViewModel {
  const { askAtlas } = useHostActions();
  const { now } = useViewModelSettings();

  const details = useAssetQuery(asset);
  const data = details.data ?? undefined;

  const related = [data?.assetClass, data?.assetType, data?.source, data?.root].flatMap((item) => (item ? [item] : []));
  const names = useLabelNamesQuery(related);
  const nameOf = (ref: InstanceRef | undefined) => (ref ? (names.data?.get(refKey(ref)) ?? ref.externalId) : undefined);

  const seriesList = useTimeSeriesListQuery(asset);
  const series = seriesList.data?.items ?? [];
  const latest = useLatestValuesQuery(series.map((item) => item.ref));
  const activities = useActivitiesQuery(asset);

  const lastDataAt = newestTimestamp(latest.data);
  let freshness: DataFreshness = { kind: 'unknown' };
  if (series.length > 0 && latest.isSuccess) {
    freshness =
      lastDataAt !== undefined && !isStale(lastDataAt, now())
        ? { kind: 'live', lastDataAt }
        : { kind: 'stale', lastDataAt };
  }

  const brief = useMutation({
    mutationFn: () => {
      const recent = activities.data?.items ?? [];
      const lastActivity = recent.find((activity) => activityStart(activity) !== undefined);
      const lines = [
        `Brief me on the asset "${data?.name ?? asset.externalId}" (space "${asset.space}", externalId "${asset.externalId}").`,
        data?.description ? `Description: ${data.description}.` : undefined,
        `It has ${series.length} linked time series` +
          (lastDataAt === undefined ? '.' : `; the newest data point is from ${formatDate(lastDataAt)}.`),
        lastActivity
          ? `The most recent maintenance activity is "${lastActivity.name}" (${formatDate(activityStart(lastActivity))}).`
          : undefined,
        'Summarise its current condition, recent maintenance and anything a reliability engineer should follow up on.',
      ];
      return askAtlas(lines.filter(Boolean).join(' '));
    },
  });

  return {
    status: toPanelStatus([details], details.data === null),
    asset: data,
    assetClassName: nameOf(data?.assetClass),
    assetTypeName: nameOf(data?.assetType),
    sourceName: nameOf(data?.source),
    rootName: data?.root && refKey(data.root) !== refKey(asset) ? nameOf(data.root) : undefined,
    freshness,
    errorMessage: details.isError ? errorMessage(details.error) : undefined,
    retry: () => void details.refetch(),
    briefInAtlas: () => brief.mutate(),
    isBriefing: brief.isPending,
    briefErrorMessage: brief.isError ? errorMessage(brief.error) : undefined,
  };
}
