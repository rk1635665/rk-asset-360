import { beforeEach, describe, expect, it } from 'vitest';

import { countResponse, httpError, listResponse, makeFakeInstances } from '@/__mocks__/cdfClient';
import type { FakeInstances } from '@/__mocks__/cdfClient';
import { rawActivity, ref } from '@/__mocks__/instances';
import { immediateScheduler } from '@/lib/requestScheduler';

import { DmsActivityService } from './ActivityService';

describe(DmsActivityService.name, () => {
  let instances: FakeInstances;
  let service: DmsActivityService;

  beforeEach(() => {
    instances = makeFakeInstances();
    service = new DmsActivityService(instances, immediateScheduler);
  });

  it('lists the newest activities linked to the asset in one bounded request', async () => {
    instances.list.mockResolvedValue(listResponse([rawActivity('wo-1', { sourceId: 'WO-1' })]));

    const result = await service.listForAsset(ref('pump'));

    expect(instances.list).toHaveBeenCalledWith({
      instanceType: 'node',
      sources: [{ source: { type: 'view', space: 'cdf_cdm', externalId: 'CogniteActivity', version: 'v1' } }],
      filter: {
        containsAny: {
          property: ['cdf_cdm', 'CogniteActivity/v1', 'assets'],
          values: [{ space: 'test-instances', externalId: 'pump' }],
        },
      },
      sort: [{ property: ['cdf_cdm', 'CogniteActivity/v1', 'startTime'], direction: 'descending', nullsFirst: false }],
      limit: 1000,
    });
    expect(result.items[0]).toMatchObject({ ref: ref('wo-1'), sourceId: 'WO-1' });
    expect(result.isTruncated).toBe(false);
  });

  it('reports truncation when more activities exist than one read returns', async () => {
    instances.list.mockResolvedValue(listResponse([rawActivity('wo-1')], 'more'));

    expect((await service.listForAsset(ref('pump'))).isTruncated).toBe(true);
  });

  it('reads a smaller first page when asked', async () => {
    instances.list.mockResolvedValue(listResponse([rawActivity('wo-1')], 'more'));

    const result = await service.listForAsset(ref('pump'), 100);

    expect(instances.list).toHaveBeenCalledWith(expect.objectContaining({ limit: 100 }));
    expect(result.isTruncated).toBe(true);
  });

  it('propagates request errors', async () => {
    instances.list.mockRejectedValue(httpError(500));

    await expect(service.listForAsset(ref('pump'))).rejects.toThrow('Request failed');
  });

  it('counts linked activities with an aggregate', async () => {
    instances.aggregate.mockResolvedValue(countResponse(18));

    const count = await service.countForAsset(ref('pump'));

    expect(instances.aggregate).toHaveBeenCalledWith({
      view: { type: 'view', space: 'cdf_cdm', externalId: 'CogniteActivity', version: 'v1' },
      instanceType: 'node',
      filter: {
        containsAny: {
          property: ['cdf_cdm', 'CogniteActivity/v1', 'assets'],
          values: [{ space: 'test-instances', externalId: 'pump' }],
        },
      },
      aggregates: [{ count: { property: 'externalId' } }],
    });
    expect(count).toBe(18);
  });

  it('returns zero when the aggregate has no count', async () => {
    instances.aggregate.mockResolvedValue({ items: [] });

    expect(await service.countForAsset(ref('pump'))).toBe(0);
  });
});
