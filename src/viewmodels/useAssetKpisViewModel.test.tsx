import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, TEST_NOW } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { useAssetKpisViewModel } from './useAssetKpisViewModel';
import type { KpiId, KpiTile } from './useAssetKpisViewModel';

const DAY_MS = 24 * 60 * 60 * 1000;
const PUMP = ref('pump');

describe(useAssetKpisViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('shows loading tiles while the reads are in flight', () => {
    services.timeSeries.listForAsset.mockReturnValue(pending());
    services.activities.countForAsset.mockReturnValue(pending());

    const { result } = renderHook(() => useAssetKpisViewModel(PUMP), { wrapper: createWrapper({ services }) });

    expect(tile(result.current.tiles, 'series').status).toBe('loading');
    expect(tile(result.current.tiles, 'activities').status).toBe('loading');
  });

  it('summarises series, freshness, activities, equipment and documents', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(
      listing([
        { ref: ref('flow'), name: 'Flow', type: 'numeric', isStep: false },
        { ref: ref('mode'), name: 'Mode', type: 'string', isStep: false },
      ])
    );
    services.timeSeries.getLatest.mockResolvedValue(
      new Map([['test-instances:flow', { timestamp: TEST_NOW - 3 * DAY_MS, value: 1 }]])
    );
    services.activities.countForAsset.mockResolvedValue(18);
    services.activities.listForAsset.mockResolvedValue({
      isTruncated: false,
      items: [
        { ref: ref('future'), name: 'Planned', scheduledStartTime: '2027-01-01T00:00:00Z' },
        { ref: ref('past'), name: 'Done', startTime: '2026-11-20T12:00:00Z' },
      ],
    });
    services.equipment.listForAsset.mockResolvedValue(listing([{ ref: ref('motor'), name: 'Motor' }], true));
    services.files.listForAsset.mockResolvedValue(listing([]));

    const { result } = renderHook(() => useAssetKpisViewModel(PUMP), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.tiles.every((item) => item.status === 'ready')).toBe(true));
    const tiles = result.current.tiles;
    expect(tile(tiles, 'last-data')).toMatchObject({ detail: '3 days ago', isWarning: true });
    expect(tile(tiles, 'series')).toMatchObject({ value: '2', detail: '1 numeric' });
    expect(tile(tiles, 'activities').value).toBe('18');
    // The future activity is skipped; the last maintenance is the newest one already started.
    expect(tile(tiles, 'last-maintenance').detail).toBe('7 days ago');
    expect(tile(tiles, 'equipment').value).toBe('1+');
    expect(tile(tiles, 'documents').value).toBe('0');
  });

  it('describes an asset without sensor data or past activities', async () => {
    const { result } = renderHook(() => useAssetKpisViewModel(PUMP), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(tile(result.current.tiles, 'last-maintenance').status).toBe('ready'));
    expect(tile(result.current.tiles, 'last-data')).toMatchObject({
      value: '—',
      detail: 'No sensor data',
      isWarning: false,
    });
    expect(tile(result.current.tiles, 'last-maintenance')).toMatchObject({ value: '—', detail: 'No past activity' });
  });

  it('counts documents that mention the asset when none are linked', async () => {
    services.assets.retrieve.mockResolvedValue({ ref: PUMP, name: '23-TT-92532', tags: [], aliases: [], path: [] });
    services.files.searchByText.mockResolvedValue([
      { ref: ref('sp'), name: '23-TT-92603-SP.pdf', isUploaded: true },
      { ref: ref('manual'), name: '23-HA-9114_manual.pdf', isUploaded: true },
    ]);

    const { result } = renderHook(() => useAssetKpisViewModel(PUMP), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(tile(result.current.tiles, 'documents').value).toBe('2'));
    expect(tile(result.current.tiles, 'documents')).toMatchObject({
      status: 'ready',
      detail: 'Possibly related · none linked',
      dialog: 'files',
    });
    expect(services.files.searchByText).toHaveBeenCalledWith('23-TT-92532');
  });

  it('marks a tile whose read failed', async () => {
    services.activities.countForAsset.mockRejectedValue(new Error('Forbidden'));

    const { result } = renderHook(() => useAssetKpisViewModel(PUMP), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(tile(result.current.tiles, 'activities').status).toBe('error'));
  });
});

function tile(tiles: KpiTile[], id: KpiId): KpiTile {
  const found = tiles.find((item) => item.id === id);
  if (!found) throw new Error(`No ${id} tile`);
  return found;
}
