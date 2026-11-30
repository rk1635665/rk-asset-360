import type { CogniteClient } from '@cognite/sdk';

import { cdmView } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { EquipmentInfo, Listing } from '@/domain/models';
import { parseEquipment } from '@/domain/parse';
import type { RequestScheduler } from '@/lib/requestScheduler';

import { relationEqualsFilter, SEARCH_LIMIT } from './relatedFilter';

export type EquipmentInstancesClient = Pick<CogniteClient['instances'], 'search'>;

export interface EquipmentService {
  /** Equipment whose single `asset` relation points at the asset, up to the search limit (FR-012). */
  listForAsset(asset: InstanceRef, limit?: number): Promise<Listing<EquipmentInfo>>;
}

export class DmsEquipmentService implements EquipmentService {
  private readonly instances: EquipmentInstancesClient;
  private readonly scheduler: RequestScheduler;

  constructor(instances: EquipmentInstancesClient, scheduler: RequestScheduler) {
    this.instances = instances;
    this.scheduler = scheduler;
  }

  async listForAsset(asset: InstanceRef, limit: number = SEARCH_LIMIT): Promise<Listing<EquipmentInfo>> {
    const response = await this.scheduler.run(() =>
      this.instances.search({
        view: cdmView('CogniteEquipment'),
        instanceType: 'node',
        filter: relationEqualsFilter('CogniteEquipment', 'asset', asset),
        limit,
      })
    );
    const items = response.items.map(parseEquipment);
    items.sort((a, b) => a.name.localeCompare(b.name));
    return { items, isTruncated: response.items.length >= limit };
  }
}
