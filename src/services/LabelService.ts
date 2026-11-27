import type { CogniteClient } from '@cognite/sdk';

import { cdmView, chunk, refKey, uniqueRefs } from '@/domain/instance';
import type { CdmViewId, InstanceRef } from '@/domain/instance';
import { parseName, parseUnitSymbol } from '@/domain/parse';
import type { RawInstance } from '@/domain/parse';
import type { RequestScheduler } from '@/lib/requestScheduler';

export type LabelInstancesClient = Pick<CogniteClient['instances'], 'retrieve'>;

/** Resolves display labels for related nodes (asset class/type, equipment type, file category, unit). */
export interface LabelService {
  /** Names keyed by refKey; refs that don't resolve are left out. */
  getNames(refs: InstanceRef[]): Promise<Map<string, string>>;
  /** Unit symbols keyed by refKey; refs that don't resolve are left out. */
  getUnitSymbols(refs: InstanceRef[]): Promise<Map<string, string>>;
}

/** DMS byids limit. */
const RETRIEVE_BATCH_SIZE = 1000;

export class DmsLabelService implements LabelService {
  private readonly instances: LabelInstancesClient;
  private readonly scheduler: RequestScheduler;

  constructor(instances: LabelInstancesClient, scheduler: RequestScheduler) {
    this.instances = instances;
    this.scheduler = scheduler;
  }

  async getNames(refs: InstanceRef[]): Promise<Map<string, string>> {
    const nodes = await this.retrieve(refs, 'CogniteDescribable');
    return new Map(nodes.map((node) => [refKey(node), parseName(node)]));
  }

  async getUnitSymbols(refs: InstanceRef[]): Promise<Map<string, string>> {
    const nodes = await this.retrieve(refs, 'CogniteUnit');
    const symbols = new Map<string, string>();
    for (const node of nodes) {
      const symbol = parseUnitSymbol(node);
      if (symbol) symbols.set(refKey(node), symbol);
    }
    return symbols;
  }

  private async retrieve(refs: InstanceRef[], view: CdmViewId): Promise<RawInstance[]> {
    const unique = uniqueRefs(refs);
    if (unique.length === 0) return [];
    // Each batch goes through the scheduler, so Promise.all can't exceed the concurrency cap.
    const responses = await Promise.all(
      chunk(unique, RETRIEVE_BATCH_SIZE).map((batch) =>
        this.scheduler.run(() =>
          this.instances.retrieve({
            items: batch.map((item) => ({ instanceType: 'node', space: item.space, externalId: item.externalId })),
            sources: [{ source: cdmView(view) }],
          })
        )
      )
    );
    return responses.flatMap((response) => response.items);
  }
}
