import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostActions, makeThemeEnvironment, stateWithAsset } from '@/__mocks__/providers';
import { makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { useAppTopbarViewModel } from './useAppTopbarViewModel';

describe(useAppTopbarViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('has no asset on the start page and reads nothing', () => {
    const { result } = renderHook(() => useAppTopbarViewModel(), { wrapper: createWrapper({ services }) });

    expect(result.current).toMatchObject({ hasAsset: false, assetName: undefined });
    expect(services.assets.retrieve).not.toHaveBeenCalled();
  });

  it('names the open asset, falling back to its external ID while loading', async () => {
    services.assets.retrieve.mockResolvedValue({ ref: ref('pump'), name: 'Pump 101', tags: [], aliases: [], path: [] });

    const { result } = renderHook(() => useAppTopbarViewModel(), {
      wrapper: createWrapper({ services, initialState: stateWithAsset('pump') }),
    });

    expect(result.current.assetName).toBe('pump');
    await waitFor(() => expect(result.current.assetName).toBe('Pump 101'));
  });

  it('goes home, switches theme and opens Atlas', async () => {
    const hostActions = makeHostActions();
    const themeEnvironment = makeThemeEnvironment();
    const { result } = renderHook(() => useAppTopbarViewModel(), {
      wrapper: createWrapper({ services, hostActions, themeEnvironment, initialState: stateWithAsset('pump') }),
    });

    act(() => result.current.goHome());
    expect(result.current.hasAsset).toBe(false);

    act(() => result.current.setTheme('dark'));
    expect(result.current.theme).toBe('dark');

    act(() => result.current.openAtlas());
    expect(hostActions.openAtlas).toHaveBeenCalled();
  });

  it('swallows a failure to open Atlas outside Fusion', async () => {
    const hostActions = makeHostActions();
    vi.mocked(hostActions.openAtlas).mockRejectedValue(new Error('No host'));
    const { result } = renderHook(() => useAppTopbarViewModel(), { wrapper: createWrapper({ services, hostActions }) });

    act(() => result.current.openAtlas());

    await waitFor(() => expect(hostActions.openAtlas).toHaveBeenCalled());
  });
});
