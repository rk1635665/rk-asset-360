import type { CogniteClient } from '@cognite/sdk';

import { cdmView } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { AssetDetails, AssetSummary, Listing } from '@/domain/models';
import { parseAsset } from '@/domain/parse';
import type { RequestScheduler } from '@/lib/requestScheduler';

import { relationEqualsFilter, SEARCH_LIMIT } from './relatedFilter';

export type AssetInstancesClient = Pick<CogniteClient['instances'], 'search' | 'retrieve'>;

export interface AssetService {
  /** Text search over CogniteAsset name, description, tags and aliases (FR-001). */
  search(query: string, limit?: number): Promise<AssetSummary[]>;
  /** Full asset details, or null when the asset doesn't exist or isn't readable. */
  retrieve(asset: InstanceRef): Promise<AssetDetails | null>;
  /** Direct children through CogniteAsset.parent, up to the search limit (FR-004). */
  listChildren(asset: InstanceRef, limit?: number): Promise<Listing<AssetSummary>>;
}

const ASSET_VIEW = cdmView('CogniteAsset');
const SEARCH_PROPERTIES = ['name', 'description', 'tags', 'aliases'];

function toSummary(details: AssetDetails): AssetSummary {
  return { ref: details.ref, name: details.name, description: details.description, parent: details.parent };
}

export class DmsAssetService implements AssetService {
  private readonly instances: AssetInstancesClient;
  private readonly scheduler: RequestScheduler;

  constructor(instances: AssetInstancesClient, scheduler: RequestScheduler) {
    this.instances = instances;
    this.scheduler = scheduler;
  }

  async search(query: string, limit: number = 20): Promise<AssetSummary[]> {
    const trimmed = query.trim();
    if (trimmed.length === 0) return [];
    const response = await this.scheduler.run(() =>
      this.instances.search({
        view: ASSET_VIEW,
        query: trimmed,
        instanceType: 'node',
        properties: SEARCH_PROPERTIES,
        limit,
      })
    );
    return response.items.map((item) => toSummary(parseAsset(item)));
  }

  async retrieve(asset: InstanceRef): Promise<AssetDetails | null> {
    const response = await this.scheduler.run(() =>
      this.instances.retrieve({
        items: [{ instanceType: 'node', space: asset.space, externalId: asset.externalId }],
        sources: [{ source: ASSET_VIEW }],
      })
    );
    const [item] = response.items;
    return item ? parseAsset(item) : null;
  }

  async listChildren(asset: InstanceRef, limit: number = SEARCH_LIMIT): Promise<Listing<AssetSummary>> {
    const response = await this.scheduler.run(() =>
      this.instances.search({
        view: ASSET_VIEW,
        instanceType: 'node',
        filter: relationEqualsFilter('CogniteAsset', 'parent', asset),
        limit,
      })
    );
    const items = response.items.map((item) => toSummary(parseAsset(item)));
    items.sort((a, b) => a.name.localeCompare(b.name));
    return { items, isTruncated: response.items.length >= limit };
  }
}
