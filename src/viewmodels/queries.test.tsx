import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createTestQueryClient, createWrapper } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import {
  assetQueryKey,
  useActivitiesQuery,
  useActivityCountQuery,
  useAssetQuery,
  useChildrenQuery,
  useEquipmentQuery,
  useFilesQuery,
  useLabelNamesQuery,
  useLatestValuesQuery,
  useRelatedFilesQuery,
  useTimeSeriesListQuery,
} from './queries';

const PUMP = ref('pump');

describe('shared queries', () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('keys the asset query by instance', () => {
    expect(assetQueryKey(PUMP)).toEqual(['asset', 'test-instances:pump']);
  });

  it('shares one request between every reader of the same data', async () => {
    services.activities.listForAsset.mockResolvedValue(listing([]));
    const wrapper = createWrapper({ services, queryClient: createTestQueryClient() });

    const { result } = renderHook(
      () => ({ first: useActivitiesQuery(PUMP), second: useActivitiesQuery(PUMP), asset: useAssetQuery(PUMP) }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.first.isSuccess && result.current.second.isSuccess).toBe(true));
    expect(services.activities.listForAsset).toHaveBeenCalledTimes(1);
    expect(services.assets.retrieve).toHaveBeenCalledTimes(1);
  });

  it('counts activities through the service', async () => {
    services.activities.countForAsset.mockResolvedValue(7);

    const { result } = renderHook(() => useActivityCountQuery(PUMP), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.data).toBe(7));
  });

  it('skips lookups that have nothing to look up', () => {
    const { result } = renderHook(
      () => ({
        latest: useLatestValuesQuery([]),
        labels: useLabelNamesQuery([]),
        related: useRelatedFilesQuery(PUMP, 'P-101', false),
      }),
      { wrapper: createWrapper({ services }) }
    );

    expect(result.current.latest.fetchStatus).toBe('idle');
    expect(result.current.labels.fetchStatus).toBe('idle');
    expect(result.current.related.fetchStatus).toBe('idle');
    expect(services.timeSeries.getLatest).not.toHaveBeenCalled();
    expect(services.files.searchByText).not.toHaveBeenCalled();
  });

  it('searches related files by the given text when enabled', async () => {
    const { result } = renderHook(() => useRelatedFilesQuery(PUMP, 'P-101', true), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(services.files.searchByText).toHaveBeenCalledWith('P-101');
  });

  describe('linked-item reads', () => {
    const many = (count: number) =>
      Array.from({ length: count }, (_, index) => ({ ref: ref(`e${index}`), name: `E${index}` }));

    it('reads only a first page of 100 for the overview', async () => {
      services.equipment.listForAsset.mockResolvedValue(listing(many(100), true));

      const { result } = renderHook(() => useEquipmentQuery(PUMP), { wrapper: createWrapper({ services }) });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(services.equipment.listForAsset).toHaveBeenCalledTimes(1);
      expect(services.equipment.listForAsset).toHaveBeenCalledWith(PUMP, 100);
      expect(result.current.data?.isTruncated).toBe(true);
    });

    it('needs no second read for a pop-up when the first page holds everything', async () => {
      services.files.listForAsset.mockResolvedValue(listing([]));

      const { result } = renderHook(() => useFilesQuery(PUMP, 'full'), { wrapper: createWrapper({ services }) });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(services.files.listForAsset).toHaveBeenCalledTimes(1);
      expect(services.files.listForAsset).toHaveBeenCalledWith(PUMP, 100);
    });

    it('reads the full list for a pop-up when the first page was cut off, and every reader then uses it', async () => {
      services.equipment.listForAsset.mockImplementation((_asset, limit) =>
        Promise.resolve(limit === 100 ? listing(many(100), true) : listing(many(250)))
      );

      const { result } = renderHook(
        () => ({ overview: useEquipmentQuery(PUMP), popUp: useEquipmentQuery(PUMP, 'full') }),
        {
          wrapper: createWrapper({ services }),
        }
      );

      await waitFor(() => expect(result.current.popUp.data?.items).toHaveLength(250));
      expect(services.equipment.listForAsset).toHaveBeenCalledWith(PUMP, 1000);
      expect(result.current.overview.data?.items).toHaveLength(250);
      expect(result.current.overview.data?.isTruncated).toBe(false);
    });

    it('surfaces a failed full read so the pop-up can offer a retry', async () => {
      services.timeSeries.listForAsset.mockImplementation((_asset, limit) =>
        limit === 100 ? Promise.resolve(listing([], true)) : Promise.reject(new Error('Too many requests'))
      );

      const { result } = renderHook(() => useTimeSeriesListQuery(PUMP, 'full'), {
        wrapper: createWrapper({ services }),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.error?.message).toBe('Too many requests');
    });

    it('applies the same first page to children and activities', async () => {
      services.assets.listChildren.mockResolvedValue(listing([]));
      services.activities.listForAsset.mockResolvedValue(listing([]));

      const { result } = renderHook(
        () => ({ children: useChildrenQuery(PUMP), activities: useActivitiesQuery(PUMP) }),
        {
          wrapper: createWrapper({ services }),
        }
      );

      await waitFor(() => expect(result.current.children.isSuccess && result.current.activities.isSuccess).toBe(true));
      expect(services.assets.listChildren).toHaveBeenCalledWith(PUMP, 100);
      expect(services.activities.listForAsset).toHaveBeenCalledWith(PUMP, 100);
    });
  });
});
