import type { HostAppAPI } from '@cognite/app-sdk';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ComponentType, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { AssetViewStateProvider } from './AssetViewStateProvider';
import type { SyncStateApi } from './AssetViewStateProvider';
import { useAssetViewState } from './viewStateContext';

describe(AssetViewStateProvider.name, () => {
  it('seeds state from the host initialState', () => {
    const api = makeApi();
    const initialState = JSON.stringify({ asset: { space: 's', externalId: 'pump' }, range: '90d', dialog: 'files' });

    const { result } = renderHook(() => useAssetViewState(), { wrapper: makeWrapper(api, initialState) });

    expect(result.current.state).toMatchObject({ asset: { space: 's', externalId: 'pump' }, range: '90d', dialog: 'files' });
    expect(api.syncInternalState).not.toHaveBeenCalled();
  });

  it('syncs every change to the host', async () => {
    const api = makeApi();
    const { result } = renderHook(() => useAssetViewState(), { wrapper: makeWrapper(api) });

    act(() => result.current.setRange('24h'));

    await waitFor(() => expect(api.syncInternalState).toHaveBeenCalledTimes(1));
    expect(JSON.parse(lastSynced(api))).toMatchObject({ range: '24h' });
  });

  it('clears the query and open document when selecting an asset', async () => {
    const api = makeApi();
    const { result } = renderHook(() => useAssetViewState(), { wrapper: makeWrapper(api) });

    act(() => result.current.setQuery('pump'));
    act(() => result.current.openFile({ space: 's', externalId: 'doc' }));
    act(() => result.current.selectAsset({ space: 's', externalId: 'pump-1' }));

    expect(result.current.state).toMatchObject({ asset: { space: 's', externalId: 'pump-1' }, query: '', file: null });
    await waitFor(() => expect(JSON.parse(lastSynced(api))).toMatchObject({ query: '', file: null }));
  });

  it('opens and closes a detail dialog', () => {
    const { result } = renderHook(() => useAssetViewState(), { wrapper: makeWrapper(makeApi()) });

    act(() => result.current.openDialog('trends'));
    expect(result.current.state.dialog).toBe('trends');

    act(() => result.current.openDialog(null));
    expect(result.current.state.dialog).toBeNull();
  });

  it('updates the activity filter and resets it when another asset opens', () => {
    const { result } = renderHook(() => useAssetViewState(), { wrapper: makeWrapper(makeApi()) });

    act(() => result.current.setActivityFilter('planned'));
    expect(result.current.state.activityFilter).toBe('planned');

    act(() => result.current.selectAsset({ space: 's', externalId: 'other' }));
    expect(result.current.state.activityFilter).toBe('all');
  });

  it('keeps working when the host rejects a sync', async () => {
    const api: SyncStateApi = {
      syncInternalState: vi.fn<HostAppAPI['syncInternalState']>(() => Promise.reject(new Error('host gone'))),
    };
    const { result } = renderHook(() => useAssetViewState(), { wrapper: makeWrapper(api) });

    act(() => result.current.setQuery('valve'));

    await waitFor(() => expect(api.syncInternalState).toHaveBeenCalled());
    expect(result.current.state.query).toBe('valve');
  });

  it('throws when used outside the provider', () => {
    // Arrange: silence React's error log for the expected render failure.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useAssetViewState())).toThrow('inside AssetViewStateProvider');
    consoleError.mockRestore();
  });
});

function makeApi(): SyncStateApi & { syncInternalState: ReturnType<typeof vi.fn<HostAppAPI['syncInternalState']>> } {
  return { syncInternalState: vi.fn<HostAppAPI['syncInternalState']>(() => Promise.resolve(true)) };
}

function makeWrapper(api: SyncStateApi, initialState?: string): ComponentType<{ children: ReactNode }> {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <AssetViewStateProvider api={api} initialState={initialState}>
        {children}
      </AssetViewStateProvider>
    );
  };
}

function lastSynced(api: SyncStateApi): string {
  const calls = vi.mocked(api.syncInternalState).mock.calls;
  return calls[calls.length - 1][0];
}
