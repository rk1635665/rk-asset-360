import { refKey } from '@/domain/instance';
import type { AssetHistoryEntry } from '@/state/viewState';
import { useAssetViewState } from '@/state/viewStateContext';

import { useLabelNamesQuery } from './queries';

export type HistoryStep = { label: string } | undefined;

export type AssetHistoryViewModel = {
  /** Where Back goes; undefined when there is nowhere to go. */
  back: HistoryStep;
  forward: HistoryStep;
  goBack: () => void;
  goForward: () => void;
};

/** In-app Back and Forward between assets, like a browser (FR-028). */
export function useAssetHistoryViewModel(): AssetHistoryViewModel {
  const { state, goBack, goForward } = useAssetViewState();
  const previous = state.back.length > 0 ? state.back[state.back.length - 1] : undefined;
  const next = state.forward.length > 0 ? state.forward[0] : undefined;
  const refs = [previous, next].flatMap((entry) => (entry ? [entry] : []));
  const names = useLabelNamesQuery(refs);

  const step = (entry: AssetHistoryEntry | undefined): HistoryStep => {
    if (entry === undefined) return undefined;
    if (entry === null) return { label: 'start page' };
    return { label: names.data?.get(refKey(entry)) ?? entry.externalId };
  };

  return { back: step(previous), forward: step(next), goBack, goForward };
}
