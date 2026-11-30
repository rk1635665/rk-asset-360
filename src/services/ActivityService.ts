import type { CogniteClient } from '@cognite/sdk';

import { cdmProperty, cdmView } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { ActivityInfo, Listing } from '@/domain/models';
import { parseActivity } from '@/domain/parse';
import type { RequestScheduler } from '@/lib/requestScheduler';

import { linkedToAssetFilter, SEARCH_LIMIT } from './relatedFilter';

export type ActivityInstancesClient = Pick<CogniteClient['instances'], 'list' | 'aggregate'>;

export interface ActivityService {
  /**
   * The newest activities linked to the asset, newest first by startTime, up
   * to the read limit (FR-009, FR-011). `isTruncated` says whether more exist.
   */
  listForAsset(asset: InstanceRef, limit?: number): Promise<Listing<ActivityInfo>>;
  /** Exact number of activities linked to the asset (FR-020). */
  countForAsset(asset: InstanceRef): Promise<number>;
}

/**
 * Uses /list because the newest-first order needs a sort on startTime, which
 * /search doesn't support together with this filter. Callers pass the page
 * size: the overview reads a small first page, and only when that was cut off
 * does the full read (1,000, the DMS maximum) run, so the table can offer real
 * page numbers, status counts over all activities and the yearly timeline from
 * the same data. DMS histograms only bucket numeric properties, so the
 * timeline couldn't come from /aggregate anyway.
 */
export class DmsActivityService implements ActivityService {
  private readonly instances: ActivityInstancesClient;
  private readonly scheduler: RequestScheduler;

  constructor(instances: ActivityInstancesClient, scheduler: RequestScheduler) {
    this.instances = instances;
    this.scheduler = scheduler;
  }

  async listForAsset(asset: InstanceRef, limit: number = SEARCH_LIMIT): Promise<Listing<ActivityInfo>> {
    const response = await this.scheduler.run(() =>
      this.instances.list({
        instanceType: 'node',
        sources: [{ source: cdmView('CogniteActivity') }],
        filter: linkedToAssetFilter('CogniteActivity', asset),
        sort: [{ property: cdmProperty('CogniteActivity', 'startTime'), direction: 'descending', nullsFirst: false }],
        limit,
      })
    );
    return { items: response.items.map(parseActivity), isTruncated: response.nextCursor !== undefined };
  }

  async countForAsset(asset: InstanceRef): Promise<number> {
    const response = await this.scheduler.run(() =>
      this.instances.aggregate({
        view: cdmView('CogniteActivity'),
        instanceType: 'node',
        filter: linkedToAssetFilter('CogniteActivity', asset),
        aggregates: [{ count: { property: 'externalId' } }],
      })
    );
    const count = response.items[0]?.aggregates.find((item) => item.aggregate === 'count');
    return count && 'value' in count && typeof count.value === 'number' ? count.value : 0;
  }
}
