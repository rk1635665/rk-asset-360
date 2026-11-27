import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { AssetDetails } from '@/domain/models';

import { useHierarchyViewModel } from './useHierarchyViewModel';

const PUMP: AssetDetails = {
  ref: ref('pump'),
  name: 'Pump 1',
  tags: [],
  aliases: [],
  path: [ref('root'), ref('area'), ref('pump')],
};

describe(useHierarchyViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is loading until the asset and children are fetched', () => {
    services.assets.listChildren.mockReturnValue(pending());

    const { result } = renderHook(() => useHierarchyViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    expect(result.current.status).toBe('loading');
  });

  it('returns named ancestors without the asset itself, and its children', async () => {
    services.assets.retrieve.mockResolvedValue(PUMP);
    services.assets.listChildren.mockResolvedValue(listing([{ ref: ref('seal'), name: 'Seal' }], true));
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:root', 'Plant']]));

    const { result } = renderHook(() => useHierarchyViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.ancestors[0]?.name).toBe('Plant'));
    expect(result.current.status).toBe('ready');
    expect(result.current.ancestors).toEqual([
      { ref: ref('root'), name: 'Plant' },
      { ref: ref('area'), name: 'area' },
    ]);
    expect(result.current.children).toEqual([{ ref: ref('seal'), name: 'Seal' }]);
    expect(result.current.hasMoreChildren).toBe(true);
  });

  it('is empty for a root asset without children', async () => {
    services.assets.retrieve.mockResolvedValue({ ...PUMP, path: [ref('pump')] });

    const { result } = renderHook(() => useHierarchyViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('reports a children failure and retries only that request', async () => {
    services.assets.retrieve.mockResolvedValue(PUMP);
    services.assets.listChildren.mockRejectedValueOnce(new Error('Timeout')).mockResolvedValueOnce(listing([]));

    const { result } = renderHook(() => useHierarchyViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Timeout');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(services.assets.retrieve).toHaveBeenCalledTimes(1);
  });

  it('retries the asset request when that is what failed', async () => {
    services.assets.retrieve.mockRejectedValueOnce(new Error('Forbidden')).mockResolvedValueOnce(PUMP);

    const { result } = renderHook(() => useHierarchyViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('error'));

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('ready'));
  });
});
