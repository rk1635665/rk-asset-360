import { cdmProperty } from '@/domain/instance';
import type { CdmViewId, FilterDefinition, InstanceRef } from '@/domain/instance';

/**
 * DMS search returns at most 1,000 items and has no cursor. Reads that hit
 * this limit are reported as truncated so the UI can say so.
 */
export const SEARCH_LIMIT = 1000;

/**
 * Size of the first read for an asset's linked items. The overview only shows
 * a few of each, so it never waits on a 1,000-item response; the full read
 * (`SEARCH_LIMIT`) happens only when a pop-up needs the whole list and this
 * first page was cut off.
 */
export const FIRST_PAGE_LIMIT = 100;

/**
 * Filter for nodes whose `assets` list contains the asset.
 *
 * CogniteTimeSeries, CogniteActivity and CogniteFile link to assets through a
 * list of direct relations, and reverse relations over lists can't be
 * traversed with /query. The docs recommend /search with containsAny instead:
 * https://docs.cognite.com/cdf/dm/dm_concepts/dm_querying#reverse-direct-relations-targeting-lists-cant-be-traversed-using-the-graph-query-endpoint
 */
export function linkedToAssetFilter(view: CdmViewId, asset: InstanceRef): FilterDefinition {
  return {
    containsAny: {
      property: cdmProperty(view, 'assets'),
      values: [{ space: asset.space, externalId: asset.externalId }],
    },
  };
}

/** Filter for nodes whose single direct relation `property` points at `target`. */
export function relationEqualsFilter(view: CdmViewId, property: string, target: InstanceRef): FilterDefinition {
  return {
    equals: {
      property: cdmProperty(view, property),
      value: { space: target.space, externalId: target.externalId },
    },
  };
}
