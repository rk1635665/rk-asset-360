import type { AnyDatapointAggregates, CogniteClient, Datapoints, DatapointsMultiQuery } from '@cognite/sdk';

import { cdmView, chunk, isInstanceRef, refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { LatestValue, Listing, TimeSeriesInfo, TrendPoint, TrendSeries } from '@/domain/models';
import { parseTimeSeries } from '@/domain/parse';
import { getTimeRangeOption } from '@/domain/timeRange';
import type { TimeRange } from '@/domain/timeRange';
import type { RequestScheduler } from '@/lib/requestScheduler';

import { linkedToAssetFilter, SEARCH_LIMIT } from './relatedFilter';

export type TimeSeriesInstancesClient = Pick<CogniteClient['instances'], 'search'>;
/**
 * The datapoints calls this service makes. `retrieve` is declared with the one
 * signature we call (the SDK's own overloads all satisfy it), so a test fake
 * only has to implement that signature.
 */
export type DatapointsClient = {
  retrieve: (query: DatapointsMultiQuery) => Promise<(AnyDatapointAggregates | Datapoints)[]>;
  retrieveLatest: CogniteClient['datapoints']['retrieveLatest'];
};
type TrendResponseItem = AnyDatapointAggregates | Datapoints;

export interface TimeSeriesService {
  /** Time series whose `assets` list contains the asset, up to the search limit (FR-005). */
  listForAsset(asset: InstanceRef, limit?: number): Promise<Listing<TimeSeriesInfo>>;
  /**
   * Average/min/max aggregates over the range, by instanceId (FR-006, FR-006a).
   * Pass already-fetched latest values to avoid a second datapoints/latest call.
   */
  getTrends(series: InstanceRef[], range: TimeRange, latest?: Map<string, LatestValue>): Promise<TrendSeries[]>;
  /** Latest value per series, keyed by refKey (FR-007). */
  getLatest(series: InstanceRef[]): Promise<Map<string, LatestValue>>;
}

/** Datapoints API accepts at most 100 time series per request. */
const DATAPOINTS_BATCH_SIZE = 100;
const MAX_POINTS_PER_SERIES = 1000;

function toMillis(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Date.parse(value);
  return Number.NaN;
}

function readNumber(source: object, key: 'average' | 'min' | 'max' | 'value' | 'numericValue'): number | undefined {
  if (!(key in source)) return undefined;
  const value: unknown = Reflect.get(source, key);
  return typeof value === 'number' ? value : undefined;
}

function readString(source: object, key: 'value' | 'stringValue'): string | undefined {
  if (!(key in source)) return undefined;
  const value: unknown = Reflect.get(source, key);
  return typeof value === 'string' ? value : undefined;
}

function toTrendPoint(datapoint: object): TrendPoint {
  return {
    timestamp: toMillis(Reflect.get(datapoint, 'timestamp')),
    average: readNumber(datapoint, 'average'),
    min: readNumber(datapoint, 'min'),
    max: readNumber(datapoint, 'max'),
  };
}

function toLatestValue(datapoint: object): LatestValue | undefined {
  const timestamp = toMillis(Reflect.get(datapoint, 'timestamp'));
  const value =
    readNumber(datapoint, 'value') ??
    readString(datapoint, 'value') ??
    readString(datapoint, 'stringValue') ??
    readNumber(datapoint, 'numericValue');
  return value === undefined ? undefined : { timestamp, value };
}

/**
 * Pairs each response item with the series it answers. Matches on the echoed
 * instanceId; if the API omits it, falls back to request order, which is only
 * safe when no unknown IDs were dropped (same length as the request).
 */
function matchToRequest<Item extends { instanceId?: unknown }>(
  batch: InstanceRef[],
  items: Item[]
): { ref: InstanceRef; item: Item }[] {
  const byKey = new Map(batch.map((ref) => [refKey(ref), ref]));
  const sameLength = items.length === batch.length;
  const matched: { ref: InstanceRef; item: Item }[] = [];
  items.forEach((item, index) => {
    const ref = isInstanceRef(item.instanceId)
      ? byKey.get(refKey(item.instanceId))
      : sameLength
        ? batch[index]
        : undefined;
    if (ref) matched.push({ ref, item });
  });
  return matched;
}

export class CdfTimeSeriesService implements TimeSeriesService {
  private readonly instances: TimeSeriesInstancesClient;
  private readonly datapoints: DatapointsClient;
  private readonly scheduler: RequestScheduler;
  private readonly now: () => number;

  constructor(
    instances: TimeSeriesInstancesClient,
    datapoints: DatapointsClient,
    scheduler: RequestScheduler,
    now: () => number = Date.now
  ) {
    this.instances = instances;
    this.datapoints = datapoints;
    this.scheduler = scheduler;
    this.now = now;
  }

  async listForAsset(asset: InstanceRef, limit: number = SEARCH_LIMIT): Promise<Listing<TimeSeriesInfo>> {
    const response = await this.scheduler.run(() =>
      this.instances.search({
        view: cdmView('CogniteTimeSeries'),
        instanceType: 'node',
        filter: linkedToAssetFilter('CogniteTimeSeries', asset),
        limit,
      })
    );
    const items = response.items.map(parseTimeSeries);
    items.sort((a, b) => a.name.localeCompare(b.name));
    return { items, isTruncated: response.items.length >= limit };
  }

  async getTrends(
    series: InstanceRef[],
    range: TimeRange,
    knownLatest?: Map<string, LatestValue>
  ): Promise<TrendSeries[]> {
    if (series.length === 0) return [];
    const option = getTimeRangeOption(range);
    const now = this.now();

    // A series whose newest point is older than the range would chart nothing,
    // so its window ends at that point instead of now.
    const latest = knownLatest ?? (await this.getLatest(series));
    const windows = new Map(
      series.map((ref) => {
        const last = latest.get(refKey(ref))?.timestamp;
        const endsAtLatestData = last !== undefined && Number.isFinite(last) && last < now - option.durationMs;
        const end = endsAtLatestData ? last + 1 : now;
        return [refKey(ref), { start: end - option.durationMs, end, endsAtLatestData }];
      })
    );

    const batches = chunk(series, DATAPOINTS_BATCH_SIZE);
    const responses = await Promise.all(
      batches.map((batch) =>
        this.scheduler.run(() =>
          this.datapoints.retrieve({
            items: batch.map((ref) => {
              const window = windows.get(refKey(ref))!;
              return {
                instanceId: { space: ref.space, externalId: ref.externalId },
                start: window.start,
                end: window.end,
              };
            }),
            aggregates: ['average', 'min', 'max'],
            granularity: option.granularity,
            limit: MAX_POINTS_PER_SERIES,
            ignoreUnknownIds: true,
          })
        )
      )
    );

    const pointsByKey = new Map<string, TrendPoint[]>();
    responses.forEach((items, index) => {
      // The SDK types the result as a union of arrays; widen it to an array of the union.
      const widened: TrendResponseItem[] = [...items];
      for (const { ref, item } of matchToRequest(batches[index], widened)) {
        pointsByKey.set(refKey(ref), item.datapoints.map(toTrendPoint));
      }
    });

    return series.map((ref) => {
      const window = windows.get(refKey(ref))!;
      return {
        ref,
        points: pointsByKey.get(refKey(ref)) ?? [],
        windowEnd: window.end,
        endsAtLatestData: window.endsAtLatestData,
      };
    });
  }

  async getLatest(series: InstanceRef[]): Promise<Map<string, LatestValue>> {
    const latest = new Map<string, LatestValue>();
    if (series.length === 0) return latest;
    const batches = chunk(series, DATAPOINTS_BATCH_SIZE);
    const responses = await Promise.all(
      batches.map((batch) =>
        this.scheduler.run(() =>
          this.datapoints.retrieveLatest(
            batch.map((item) => ({ instanceId: { space: item.space, externalId: item.externalId }, before: 'now' })),
            { ignoreUnknownIds: true }
          )
        )
      )
    );
    responses.forEach((items, index) => {
      for (const { ref, item } of matchToRequest(batches[index], items)) {
        const [datapoint] = item.datapoints;
        const value = datapoint ? toLatestValue(datapoint) : undefined;
        if (value) latest.set(refKey(ref), value);
      }
    });
    return latest;
  }
}
