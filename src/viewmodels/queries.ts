import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';

import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { Listing } from '@/domain/models';
import { FIRST_PAGE_LIMIT, SEARCH_LIMIT } from '@/services/relatedFilter';
import { useServices } from '@/services/ServicesContext';

/**
 * CDF reads shared by more than one view model. Using the same hook (and so
 * the same query key and function) everywhere means the header, the KPI strip
 * and the panels share one cached request instead of each fetching its own.
 */

export function assetQueryKey(asset: InstanceRef) {
  return ['asset', refKey(asset)];
}

export function useAssetQuery(asset: InstanceRef) {
  const { assets } = useServices();
  return useQuery({ queryKey: assetQueryKey(asset), queryFn: () => assets.retrieve(asset) });
}

/**
 * How much of an asset's linked items a reader needs: `overview` cards show a
 * few, so the first page is enough; `full` readers (pop-ups, the yearly
 * timeline) need the whole bounded list.
 */
export type ReadDepth = 'overview' | 'full';

/**
 * Reads an asset's linked items in two steps. Everyone shares one first page
 * of FIRST_PAGE_LIMIT; only a `full` reader whose first page was cut off
 * triggers the SEARCH_LIMIT read. Once that has loaded, every reader uses it.
 * While it loads the first page stays on screen (with its truncation note);
 * if it fails, the error is surfaced so the pop-up can offer a retry.
 */
function useLinkedItemsQuery<T>(
  key: string,
  asset: InstanceRef,
  depth: ReadDepth,
  read: (limit: number) => Promise<Listing<T>>
): UseQueryResult<Listing<T>> {
  const first = useQuery({ queryKey: [key, refKey(asset), FIRST_PAGE_LIMIT], queryFn: () => read(FIRST_PAGE_LIMIT) });
  const full = useQuery({
    queryKey: [key, refKey(asset), SEARCH_LIMIT],
    enabled: depth === 'full' && first.data?.isTruncated === true,
    queryFn: () => read(SEARCH_LIMIT),
  });
  return full.data !== undefined || full.isError ? full : first;
}

export function useChildrenQuery(asset: InstanceRef, depth: ReadDepth = 'overview') {
  const { assets } = useServices();
  return useLinkedItemsQuery('asset-children', asset, depth, (limit) => assets.listChildren(asset, limit));
}

export function useTimeSeriesListQuery(asset: InstanceRef, depth: ReadDepth = 'overview') {
  const { timeSeries } = useServices();
  return useLinkedItemsQuery('time-series', asset, depth, (limit) => timeSeries.listForAsset(asset, limit));
}

export function useLatestValuesQuery(series: InstanceRef[]) {
  const { timeSeries } = useServices();
  return useQuery({
    queryKey: ['time-series-latest', ...series.map(refKey)],
    enabled: series.length > 0,
    queryFn: () => timeSeries.getLatest(series),
  });
}

/** The newest activities, shared by the summary, the table, the timeline and the trend markers. */
export function useActivitiesQuery(asset: InstanceRef, depth: ReadDepth = 'overview') {
  const { activities } = useServices();
  return useLinkedItemsQuery('activities', asset, depth, (limit) => activities.listForAsset(asset, limit));
}

export function useActivityCountQuery(asset: InstanceRef) {
  const { activities } = useServices();
  return useQuery({ queryKey: ['activity-count', refKey(asset)], queryFn: () => activities.countForAsset(asset) });
}

export function useEquipmentQuery(asset: InstanceRef, depth: ReadDepth = 'overview') {
  const { equipment } = useServices();
  return useLinkedItemsQuery('equipment', asset, depth, (limit) => equipment.listForAsset(asset, limit));
}

export function useFilesQuery(asset: InstanceRef, depth: ReadDepth = 'overview') {
  const { files } = useServices();
  return useLinkedItemsQuery('files', asset, depth, (limit) => files.listForAsset(asset, limit));
}

/**
 * Files that mention the asset by name. Only looked up when nothing is linked
 * directly (`enabled`), and shared by the documents panel and the key figures.
 */
export function useRelatedFilesQuery(asset: InstanceRef, searchText: string | undefined, enabled: boolean) {
  const { files } = useServices();
  return useQuery({
    queryKey: ['files-related', refKey(asset), searchText],
    enabled: enabled && Boolean(searchText),
    queryFn: () => files.searchByText(searchText ?? ''),
  });
}

/** Display names for related instances (classes, types, source systems…), batched in one lookup. */
export function useLabelNamesQuery(refs: InstanceRef[]) {
  const { labels } = useServices();
  return useQuery({
    queryKey: ['labels', ...refs.map(refKey)],
    enabled: refs.length > 0,
    queryFn: () => labels.getNames(refs),
  });
}
