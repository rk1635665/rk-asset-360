import { createContext, useContext } from 'react';

import type { InstanceRef } from '@/domain/instance';
import type { TimeRange } from '@/domain/timeRange';

import type { AssetViewState, PanelId } from './viewState';

export type AssetViewStateContextValue = {
  state: AssetViewState;
  /** Opens an asset; clears the search query and any open document. */
  selectAsset: (asset: InstanceRef | null) => void;
  setRange: (range: TimeRange) => void;
  setPanel: (panel: PanelId) => void;
  setQuery: (query: string) => void;
  openFile: (file: InstanceRef | null) => void;
};

export const AssetViewStateContext = createContext<AssetViewStateContextValue | null>(null);

export function useAssetViewState(): AssetViewStateContextValue {
  const value = useContext(AssetViewStateContext);
  if (!value) throw new Error('useAssetViewState must be used inside AssetViewStateProvider');
  return value;
}
