import { beforeEach, describe, expect, it } from 'vitest';

import { httpError, listResponse, makeFakeInstances } from '@/__mocks__/cdfClient';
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

  it('lists activities linked to the asset, newest first, one page at a time', async () => {
    instances.list.mockResolvedValue(listResponse([rawActivity('wo-1', { sourceId: 'WO-1' })], 'cursor-2'));

    const page = await service.listForAsset(ref('pump'), { cursor: 'cursor-1' });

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
      limit: 25,
      cursor: 'cursor-1',
    });
    expect(page.items[0]).toMatchObject({ ref: ref('wo-1'), sourceId: 'WO-1' });
    expect(page.nextCursor).toBe('cursor-2');
  });

  it('propagates request errors', async () => {
    instances.list.mockRejectedValue(httpError(500));

    await expect(service.listForAsset(ref('pump'))).rejects.toThrow('Request failed');
  });
});
