import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper } from '@/__mocks__/providers';
import { makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { AssetDetails } from '@/domain/models';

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

describe(useAssetOverviewViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is loading while the asset is fetched', () => {
    services.assets.retrieve.mockReturnValue(pending());

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    expect(result.current.status).toBe('loading');
  });

  it('returns the asset with class and type names', async () => {
    services.assets.retrieve.mockResolvedValue(PUMP);
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:class-1', 'Pump']]));

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.assetClassName).toBe('Pump'));
    expect(result.current.status).toBe('ready');
    expect(result.current.asset?.name).toBe('Pump 1');
    // Unresolved labels fall back to the external ID.
    expect(result.current.assetTypeName).toBe('type-1');
  });

  it('reports a missing asset as empty', async () => {
    const { result } = renderHook(() => useAssetOverviewViewModel(ref('gone')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('reports errors and retries', async () => {
    services.assets.retrieve.mockRejectedValueOnce(new Error('Forbidden')).mockResolvedValueOnce(PUMP);

    const { result } = renderHook(() => useAssetOverviewViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Forbidden');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('ready'));
  });
});
