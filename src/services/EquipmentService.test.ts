import { beforeEach, describe, expect, it } from 'vitest';

import { httpError, makeFakeInstances } from '@/__mocks__/cdfClient';
import type { FakeInstances } from '@/__mocks__/cdfClient';
import { rawEquipment, ref } from '@/__mocks__/instances';
import { immediateScheduler } from '@/lib/requestScheduler';

import { DmsEquipmentService } from './EquipmentService';

describe(DmsEquipmentService.name, () => {
  let instances: FakeInstances;
  let service: DmsEquipmentService;

  beforeEach(() => {
    instances = makeFakeInstances();
    service = new DmsEquipmentService(instances, immediateScheduler);
  });

  it('searches equipment on the single asset relation and sorts by name', async () => {
    instances.search.mockResolvedValue({
      items: [rawEquipment('b', { name: 'Motor' }), rawEquipment('a', { name: 'Impeller' })],
    });

    const equipment = await service.listForAsset(ref('pump'));

    expect(instances.search).toHaveBeenCalledWith({
      view: { type: 'view', space: 'cdf_cdm', externalId: 'CogniteEquipment', version: 'v1' },
      instanceType: 'node',
      filter: {
        equals: {
          property: ['cdf_cdm', 'CogniteEquipment/v1', 'asset'],
          value: { space: 'test-instances', externalId: 'pump' },
        },
      },
      limit: 1000,
    });
    expect(equipment.items.map((item) => item.name)).toEqual(['Impeller', 'Motor']);
    expect(equipment.isTruncated).toBe(false);
  });

  it('reports truncation when the search limit is reached', async () => {
    instances.search.mockResolvedValue({
      items: Array.from({ length: 1000 }, (_, index) => rawEquipment(`e${index}`)),
    });

    expect((await service.listForAsset(ref('pump'))).isTruncated).toBe(true);
  });

  it('reads a smaller page when asked and reports truncation against it', async () => {
    instances.search.mockResolvedValue({ items: Array.from({ length: 100 }, (_, index) => rawEquipment(`e${index}`)) });

    const equipment = await service.listForAsset(ref('pump'), 100);

    expect(instances.search).toHaveBeenCalledWith(expect.objectContaining({ limit: 100 }));
    expect(equipment.isTruncated).toBe(true);
  });

  it('propagates request errors', async () => {
    instances.search.mockRejectedValue(httpError(403, 'Forbidden'));

    await expect(service.listForAsset(ref('pump'))).rejects.toThrow('Forbidden');
  });
});
