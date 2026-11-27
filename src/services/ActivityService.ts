import type { CogniteClient } from '@cognite/sdk';

import { cdmProperty, cdmView } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { ActivityInfo, Page } from '@/domain/models';
import { parseActivity } from '@/domain/parse';
import type { RequestScheduler } from '@/lib/requestScheduler';

import { linkedToAssetFilter } from './relatedFilter';

export type ActivityInstancesClient = Pick<CogniteClient['instances'], 'list'>;

export const ACTIVITY_PAGE_SIZE = 25;

export interface ActivityService {
  /** One page of activities linked to the asset, newest first by startTime (FR-009, FR-011). */
  listForAsset(asset: InstanceRef, options?: { cursor?: string; limit?: number }): Promise<Page<ActivityInfo>>;
}

/**
 * Uses /list deliberately: newest-first paging needs a sort *and* a cursor.
 * /search has no cursor, and /query can't combine a cursor with a custom sort
 * unless a cursorable index backs that sort
 * (https://docs.cognite.com/cdf/dm/dm_concepts/dm_querying#pagination).
 * /list emits a cursor for any sort, and the containsAny filter keeps each
 * asset's result set small (hundreds of rows in the sandbox).
 */
export class DmsActivityService implements ActivityService {
  private readonly instances: ActivityInstancesClient;
  private readonly scheduler: RequestScheduler;

  constructor(instances: ActivityInstancesClient, scheduler: RequestScheduler) {
    this.instances = instances;
    this.scheduler = scheduler;
  }

  async listForAsset(
    asset: InstanceRef,
    options: { cursor?: string; limit?: number } = {}
  ): Promise<Page<ActivityInfo>> {
    const response = await this.scheduler.run(() =>
      this.instances.list({
        instanceType: 'node',
        sources: [{ source: cdmView('CogniteActivity') }],
        filter: linkedToAssetFilter('CogniteActivity', asset),
        sort: [{ property: cdmProperty('CogniteActivity', 'startTime'), direction: 'descending', nullsFirst: false }],
        limit: options.limit ?? ACTIVITY_PAGE_SIZE,
        cursor: options.cursor,
      })
    );
    return { items: response.items.map(parseActivity), nextCursor: response.nextCursor };
  }
}
