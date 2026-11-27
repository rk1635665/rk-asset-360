import type { HostAppAPI } from '@cognite/app-sdk';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { parseViewState, serializeViewState } from './viewState';
import type { AssetViewState } from './viewState';
import { AssetViewStateContext } from './viewStateContext';
import type { AssetViewStateContextValue } from './viewStateContext';

export type SyncStateApi = Pick<HostAppAPI, 'syncInternalState'>;

type AssetViewStateProviderProps = {
  api: SyncStateApi;
  /** The state string the host restored from the URL on this load. */
  initialState?: string;
  children: ReactNode;
};

/**
 * Owns the host-synced view state: seeds it from `initialState` and pushes every
 * change to the host with `syncInternalState`, so reloads and shared links
 * restore the same asset, time range, panel, search and document.
 */
export function AssetViewStateProvider({ api, initialState, children }: AssetViewStateProviderProps) {
  const [state, setState] = useState<AssetViewState>(() => parseViewState(initialState));
  const serialized = serializeViewState(state);
  const lastSynced = useRef(serialized);

  useEffect(() => {
    if (serialized === lastSynced.current) return;
    lastSynced.current = serialized;
    // A failed sync only affects the URL, not what the user sees.
    api.syncInternalState(serialized).catch(() => undefined);
  }, [api, serialized]);

  const value = useMemo<AssetViewStateContextValue>(
    () => ({
      state,
      selectAsset: (asset) => setState((previous) => ({ ...previous, asset, file: null, query: '' })),
      setRange: (range) => setState((previous) => ({ ...previous, range })),
      setPanel: (panel) => setState((previous) => ({ ...previous, panel })),
      setQuery: (query) => setState((previous) => ({ ...previous, query })),
      openFile: (file) => setState((previous) => ({ ...previous, file })),
    }),
    [state]
  );

  return <AssetViewStateContext.Provider value={value}>{children}</AssetViewStateContext.Provider>;
}
