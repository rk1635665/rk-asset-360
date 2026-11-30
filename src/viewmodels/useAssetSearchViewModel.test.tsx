import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper } from '@/__mocks__/providers';
import { makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { useAssetSearchViewModel } from './useAssetSearchViewModel';

describe(useAssetSearchViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is idle before the user types', () => {
    const { result } = renderHook(() => useAssetSearchViewModel(), { wrapper: createWrapper({ services }) });

    expect(result.current.status).toBe('idle');
    expect(services.assets.search).not.toHaveBeenCalled();
  });

  it('asks for more characters below the minimum length', () => {
    const { result } = renderHook(() => useAssetSearchViewModel(), { wrapper: createWrapper({ services }) });

    act(() => result.current.setQuery('p'));

    expect(result.current.status).toBe('too-short');
  });

  it('shows loading while the search runs', async () => {
    services.assets.search.mockReturnValue(pending());
    const { result } = renderHook(() => useAssetSearchViewModel(), { wrapper: createWrapper({ services }) });

    act(() => result.current.setQuery('pump'));

    await waitFor(() => expect(services.assets.search).toHaveBeenCalledWith('pump'));
    expect(result.current.status).toBe('loading');
  });

  it('returns results with parent names', async () => {
    services.assets.search.mockResolvedValue([{ ref: ref('p-1'), name: 'Pump 1', parent: ref('area') }]);
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:area', 'Area 51']]));
    const { result } = renderHook(() => useAssetSearchViewModel(), { wrapper: createWrapper({ services }) });

    act(() => result.current.setQuery('pump'));

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.results).toEqual([
      { ref: ref('p-1'), name: 'Pump 1', parent: ref('area'), parentName: 'Area 51' },
    ]);
  });

  it('still returns results when parent names fail to load', async () => {
    services.assets.search.mockResolvedValue([{ ref: ref('p-1'), name: 'Pump 1', parent: ref('area') }]);
    services.labels.getNames.mockRejectedValue(new Error('Forbidden'));
    const { result } = renderHook(() => useAssetSearchViewModel(), { wrapper: createWrapper({ services }) });

    act(() => result.current.setQuery('pump'));

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.results[0].parentName).toBeUndefined();
  });

  it('reports an empty result', async () => {
    const { result } = renderHook(() => useAssetSearchViewModel(), { wrapper: createWrapper({ services }) });

    act(() => result.current.setQuery('nothing'));

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('reports errors and retries', async () => {
    services.assets.search.mockRejectedValueOnce(new Error('Too many requests'));
    const { result } = renderHook(() => useAssetSearchViewModel(), { wrapper: createWrapper({ services }) });

    act(() => result.current.setQuery('pump'));

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Too many requests');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('selects an asset and clears the query', async () => {
    const { result } = renderHook(() => useAssetSearchViewModel(), { wrapper: createWrapper({ services }) });
    act(() => result.current.setQuery('pump'));

    act(() => result.current.select(ref('p-1')));

    expect(result.current.query).toBe('');
  });
});
