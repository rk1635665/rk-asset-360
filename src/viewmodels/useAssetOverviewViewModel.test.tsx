import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostActions, TEST_NOW } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { AssetDetails, TimeSeriesInfo } from '@/domain/models';

import { useAssetOverviewViewModel } from './useAssetOverviewViewModel';

const PUMP: AssetDetails = {
  ref: ref('pump'),
  name: 'Pump 1',
  tags: ['critical'],
  aliases: [],
  path: [ref('root'), ref('pump')],
  assetClass: ref('class-1'),
  assetType: ref('type-1'),
};

const DAY_MS = 24 * 60 * 60 * 1000;

describe(useAssetOverviewViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is loading while the asset is fetched', () => {
    services.assets.retrieve.mockReturnValue(pending());

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    expect(result.current.status).toBe('loading');
  });

  it('returns the asset with class and type names', async () => {
    services.assets.retrieve.mockResolvedValue(PUMP);
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:class-1', 'Pump']]));

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.assetClassName).toBe('Pump'));
    expect(result.current.status).toBe('ready');
    expect(result.current.asset?.name).toBe('Pump 1');
    // Unresolved labels fall back to the external ID.
    expect(result.current.assetTypeName).toBe('type-1');
  });

  it('names the source system and root asset', async () => {
    services.assets.retrieve.mockResolvedValue({ ...PUMP, source: ref('sap'), root: ref('root') });
    services.labels.getNames.mockResolvedValue(
      new Map([
        ['test-instances:sap', 'SAP'],
        ['test-instances:root', 'Valhall'],
      ])
    );

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.sourceName).toBe('SAP'));
    expect(result.current.rootName).toBe('Valhall');
  });

  it('does not repeat the asset as its own root', async () => {
    services.assets.retrieve.mockResolvedValue({ ...PUMP, root: ref('pump') });

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.rootName).toBeUndefined();
  });

  it('reports live data when a series updated in the last 24 hours', async () => {
    services.assets.retrieve.mockResolvedValue(PUMP);
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow'), series('temp')]));
    services.timeSeries.getLatest.mockResolvedValue(
      new Map([
        ['test-instances:flow', { timestamp: TEST_NOW - 10 * DAY_MS, value: 1 }],
        ['test-instances:temp', { timestamp: TEST_NOW - 60_000, value: 2 }],
      ])
    );

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.freshness).toEqual({ kind: 'live', lastDataAt: TEST_NOW - 60_000 }));
  });

  it('reports stale data when nothing updated recently', async () => {
    services.assets.retrieve.mockResolvedValue(PUMP);
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));
    services.timeSeries.getLatest.mockResolvedValue(
      new Map([['test-instances:flow', { timestamp: TEST_NOW - 3 * DAY_MS, value: 1 }]])
    );

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.freshness).toEqual({ kind: 'stale', lastDataAt: TEST_NOW - 3 * DAY_MS }));
  });

  it('leaves freshness unknown for an asset without time series', async () => {
    services.assets.retrieve.mockResolvedValue(PUMP);

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.freshness).toEqual({ kind: 'unknown' });
  });

  it('asks Atlas for a briefing with the asset context', async () => {
    services.assets.retrieve.mockResolvedValue({ ...PUMP, description: 'Feed pump' });
    services.activities.listForAsset.mockResolvedValue({
      isTruncated: false,
      items: [{ ref: ref('wo'), name: 'Replace seal', startTime: '2026-11-01T08:00:00Z' }],
    });
    const hostActions = makeHostActions();
    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), {
      wrapper: createWrapper({ services, hostActions }),
    });
    await waitFor(() => expect(result.current.status).toBe('ready'));
    await waitFor(() => expect(services.activities.listForAsset).toHaveBeenCalled());

    act(() => result.current.briefInAtlas());

    await waitFor(() => expect(hostActions.askAtlas).toHaveBeenCalled());
    const message = vi.mocked(hostActions.askAtlas).mock.calls[0][0];
    expect(message).toContain('"Pump 1"');
    expect(message).toContain('Description: Feed pump.');
    expect(message).toContain('"Replace seal"');
  });

  it('reports when Atlas could not be opened', async () => {
    services.assets.retrieve.mockResolvedValue(PUMP);
    const hostActions = makeHostActions();
    vi.mocked(hostActions.askAtlas).mockRejectedValue(new Error('No sidebar'));
    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), {
      wrapper: createWrapper({ services, hostActions }),
    });
    await waitFor(() => expect(result.current.status).toBe('ready'));

    act(() => result.current.briefInAtlas());

    await waitFor(() => expect(result.current.briefErrorMessage).toBe('No sidebar'));
  });

  it('reports a missing asset as empty', async () => {
    const { result } = renderHook(() => useAssetOverviewViewModel(ref('gone')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('reports errors and retries', async () => {
    services.assets.retrieve.mockRejectedValueOnce(new Error('Forbidden')).mockResolvedValueOnce(PUMP);

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Forbidden');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('ready'));
  });
});

function series(externalId: string): TimeSeriesInfo {
  return { ref: ref(externalId), name: externalId, type: 'numeric', isStep: false };
}
