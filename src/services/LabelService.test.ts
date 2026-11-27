import { beforeEach, describe, expect, it } from 'vitest';

import { httpError, makeFakeInstances } from '@/__mocks__/cdfClient';
import type { FakeInstances } from '@/__mocks__/cdfClient';
import { ref, sdkNode } from '@/__mocks__/instances';
import { immediateScheduler } from '@/lib/requestScheduler';

import { DmsLabelService } from './LabelService';

describe(DmsLabelService.name, () => {
  let instances: FakeInstances;
  let service: DmsLabelService;

  beforeEach(() => {
    instances = makeFakeInstances();
    service = new DmsLabelService(instances, immediateScheduler);
  });

  describe('getNames', () => {
    it('retrieves unique refs through CogniteDescribable and keys names by ref', async () => {
      instances.retrieve.mockResolvedValue({
        items: [sdkNode('CogniteDescribable', 'class-1', { name: 'Pump' })],
      });

      const names = await service.getNames([ref('class-1'), ref('class-1')]);

      expect(instances.retrieve).toHaveBeenCalledWith({
        items: [{ instanceType: 'node', space: 'test-instances', externalId: 'class-1' }],
        sources: [{ source: { type: 'view', space: 'cdf_cdm', externalId: 'CogniteDescribable', version: 'v1' } }],
      });
      expect(names.get('test-instances:class-1')).toBe('Pump');
    });

    it('skips the request when there is nothing to resolve', async () => {
      expect((await service.getNames([])).size).toBe(0);
      expect(instances.retrieve).not.toHaveBeenCalled();
    });

    it('batches more than 1,000 refs', async () => {
      const refs = Array.from({ length: 1001 }, (_, index) => ref(`n-${index}`));

      await service.getNames(refs);

      expect(instances.retrieve).toHaveBeenCalledTimes(2);
    });

    it('propagates request errors', async () => {
      instances.retrieve.mockRejectedValue(httpError(403, 'Forbidden'));

      await expect(service.getNames([ref('x')])).rejects.toThrow('Forbidden');
    });
  });

  describe('getUnitSymbols', () => {
    it('retrieves units through CogniteUnit and keys symbols by ref', async () => {
      instances.retrieve.mockResolvedValue({
        items: [
          sdkNode('CogniteUnit', 'degC', { name: 'degree Celsius', symbol: '°C' }, 'cdf_cdm_units'),
          sdkNode('CogniteUnit', 'blank', {}, 'cdf_cdm_units'),
        ],
      });

      const symbols = await service.getUnitSymbols([ref('degC', 'cdf_cdm_units'), ref('blank', 'cdf_cdm_units')]);

      expect(instances.retrieve.mock.calls[0][0].sources).toEqual([
        { source: { type: 'view', space: 'cdf_cdm', externalId: 'CogniteUnit', version: 'v1' } },
      ]);
      expect(symbols.get('cdf_cdm_units:degC')).toBe('°C');
      expect(symbols.has('cdf_cdm_units:blank')).toBe(false);
    });
  });
});
