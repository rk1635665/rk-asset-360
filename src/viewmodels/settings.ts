import { createContext, useContext } from 'react';

export type ViewModelSettings = {
  /** Wait after the last keystroke before searching. */
  searchDebounceMs: number;
  /** Shortest query that triggers a search. */
  minSearchLength: number;
  /** Numeric series charted at once; the rest are listed with their latest value. */
  maxCharts: number;
  /** Current time in epoch ms; injected so date-dependent labels are testable. */
  now: () => number;
};

export const DEFAULT_VIEW_MODEL_SETTINGS: ViewModelSettings = {
  searchDebounceMs: 300,
  minSearchLength: 2,
  maxCharts: 6,
  now: Date.now,
};

export const ViewModelSettingsContext = createContext<ViewModelSettings>(DEFAULT_VIEW_MODEL_SETTINGS);

export function useViewModelSettings(): ViewModelSettings {
  return useContext(ViewModelSettingsContext);
}
