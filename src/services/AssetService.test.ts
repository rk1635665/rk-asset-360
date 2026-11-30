import { beforeEach, describe, expect, it, vi } from 'vitest';

import { httpError, makeFakeInstances } from '@/__mocks__/cdfClient';
import type { FakeInstances } from '@/__mocks__/cdfClient';
import { rawAsset, ref } from '@/__mocks__/instances';
import type { RequestScheduler } from '@/lib/requestScheduler';

import { DmsAssetService } from './AssetService';

const ASSET_VIEW = { type: 'view', space: 'cdf_cdm', externalId: 'CogniteAsset', version: 'v1' };

describe(DmsAssetService.name, () => {
  let instances: FakeInstances;
  let scheduler: RequestScheduler;
  let service: DmsAssetService;

  beforeEach(() => {
    instances = makeFakeInstances();
    scheduler = { run: vi.fn((request) => request()) };
    service = new DmsAssetService(instances, scheduler);
  });

  describe('search', () => {
    it('searches CogniteAsset text properties with the trimmed query, through the scheduler', async () => {
      await service.search('  pump  ', 10);

      expect(instances.search).toHaveBeenCalledWith({
        view: ASSET_VIEW,
        query: 'pump',
        instanceType: 'node',
        properties: ['name', 'description', 'tags', 'aliases'],
        limit: 10,
      });
      expect(scheduler.run).toHaveBeenCalledTimes(1);
    });

    it('returns asset summaries with parent refs', async () => {
      instances.search.mockResolvedValue({
        items: [rawAsset('p-1', { name: 'Pump 1', description: 'Feed', parent: ref('area') })],
      });

      const results = await service.search('pump');

      expect(results).toEqual([{ ref: ref('p-1'), name: 'Pump 1', description: 'Feed', parent: ref('area') }]);
    });

    it('skips the request for a blank query', async () => {
      expect(await service.search('   ')).toEqual([]);
      expect(instances.search).not.toHaveBeenCalled();
    });

    it('propagates request errors', async () => {
      instances.search.mockRejectedValue(httpError(403, 'Forbidden'));

      await expect(service.search('pump')).rejects.toThrow('Forbidden');
    });
  });

  describe('retrieve', () => {
    it('retrieves the node with the CogniteAsset view as source', async () => {
      instances.retrieve.mockResolvedValue({ items: [rawAsset('p-1', { tags: ['critical'] })] });

      const asset = await service.retrieve(ref('p-1'));

      expect(instances.retrieve).toHaveBeenCalledWith({
        items: [{ instanceType: 'node', space: 'test-instances', externalId: 'p-1' }],
        sources: [{ source: ASSET_VIEW }],
      });
      expect(asset).toMatchObject({ ref: ref('p-1'), name: 'Asset p-1', tags: ['critical'] });
    });

    it('returns null when the asset is not found', async () => {
      expect(await service.retrieve(ref('missing'))).toBeNull();
    });

    it('propagates request errors', async () => {
      instances.retrieve.mockRejectedValue(httpError(500));

      await expect(service.retrieve(ref('p-1'))).rejects.toThrow('Request failed');
    });
  });

  describe('listChildren', () => {
    it('searches on the parent relation and sorts children by name', async () => {
      instances.search.mockResolvedValue({
        items: [rawAsset('b', { name: 'Beta' }), rawAsset('a', { name: 'Alpha' })],
      });

      const children = await service.listChildren(ref('area'));

      expect(instances.search).toHaveBeenCalledWith({
        view: ASSET_VIEW,
        instanceType: 'node',
        filter: {
          equals: {
            property: ['cdf_cdm', 'CogniteAsset/v1', 'parent'],
            value: { space: 'test-instances', externalId: 'area' },
          },
        },
        limit: 1000,
      });
      expect(children.items.map((item) => item.name)).toEqual(['Alpha', 'Beta']);
      expect(children.isTruncated).toBe(false);
    });

    it('reports truncation when the search limit is reached', async () => {
      const many = Array.from({ length: 1000 }, (_, index) => rawAsset(`c${index}`));
      instances.search.mockResolvedValue({ items: many });

      expect((await service.listChildren(ref('area'))).isTruncated).toBe(true);
    });

    it('reads a smaller page of children when asked and reports truncation against it', async () => {
      instances.search.mockResolvedValue({ items: Array.from({ length: 100 }, (_, index) => rawAsset(`c${index}`)) });

      const children = await service.listChildren(ref('pump'), 100);

      expect(instances.search).toHaveBeenCalledWith(expect.objectContaining({ limit: 100 }));
      expect(children.isTruncated).toBe(true);
    });

    it('propagates request errors', async () => {
      instances.search.mockRejectedValue(httpError(429, 'Too many requests'));

      await expect(service.listChildren(ref('area'))).rejects.toThrow('Too many requests');
    });
  });
});
