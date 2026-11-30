import { createContext, useContext } from 'react';

import type { InstanceRef } from '@/domain/instance';
import type { TimeRange } from '@/domain/timeRange';

import type { ActivityFilter, AssetViewState, DialogId } from './viewState';

export type AssetViewStateContextValue = {
  state: AssetViewState;
  /** Opens an asset (null: the start page); clears per-asset state and records history. */
  selectAsset: (asset: InstanceRef | null) => void;
  /** Moves through the in-app history, like the browser's Back and Forward. */
  goBack: () => void;
  goForward: () => void;
  setRange: (range: TimeRange) => void;
  /** Opens a detail dialog, or closes it with null. */
  openDialog: (dialog: DialogId | null) => void;
  setQuery: (query: string) => void;
  openFile: (file: InstanceRef | null) => void;
  setActivityFilter: (filter: ActivityFilter) => void;
};

export const AssetViewStateContext = createContext<AssetViewStateContextValue | null>(null);

export function useAssetViewState(): AssetViewStateContextValue {
  const value = useContext(AssetViewStateContext);
  if (!value) throw new Error('useAssetViewState must be used inside AssetViewStateProvider');
  return value;
}
