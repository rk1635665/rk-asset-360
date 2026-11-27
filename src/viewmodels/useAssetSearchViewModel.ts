import { useQuery } from '@tanstack/react-query';

import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { AssetSummary } from '@/domain/models';
import { errorMessage } from '@/lib/format';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { useServices } from '@/services/ServicesContext';
import { useAssetViewState } from '@/state/viewStateContext';

import { useViewModelSettings } from './settings';

export type AssetSearchResult = AssetSummary & { parentName?: string };

export type AssetSearchStatus = 'idle' | 'too-short' | 'loading' | 'error' | 'empty' | 'ready';

export type AssetSearchViewModel = {
  query: string;
  setQuery: (query: string) => void;
  status: AssetSearchStatus;
  results: AssetSearchResult[];
  errorMessage?: string;
  minSearchLength: number;
  retry: () => void;
  select: (asset: InstanceRef) => void;
};

/** Asset search (FR-001, FR-002). The query is host-synced through the view state. */
export function useAssetSearchViewModel(): AssetSearchViewModel {
  const { assets, labels } = useServices();
  const { searchDebounceMs, minSearchLength } = useViewModelSettings();
  const { state, setQuery, selectAsset } = useAssetViewState();

  const trimmed = state.query.trim();
  const debounced = useDebouncedValue(trimmed, searchDebounceMs);
  const enabled = debounced.length >= minSearchLength;

  const search = useQuery({
    queryKey: ['asset-search', debounced],
    enabled,
    queryFn: async (): Promise<AssetSearchResult[]> => {
      const results = await assets.search(debounced);
      const parents = results.flatMap((result) => (result.parent ? [result.parent] : []));
      let parentNames = new Map<string, string>();
      try {
        parentNames = await labels.getNames(parents);
      } catch {
        // Parent names are a nice-to-have; show results without them.
      }
      return results.map((result) => ({
        ...result,
        parentName: result.parent ? parentNames.get(refKey(result.parent)) : undefined,
      }));
    },
  });

  const results = enabled && trimmed === debounced ? (search.data ?? []) : [];

  let status: AssetSearchStatus;
  if (trimmed.length === 0) status = 'idle';
  else if (trimmed.length < minSearchLength) status = 'too-short';
  else if (trimmed !== debounced || search.isPending) status = 'loading';
  else if (search.isError) status = 'error';
  else status = results.length === 0 ? 'empty' : 'ready';

  return {
    query: state.query,
    setQuery,
    status,
    results,
    errorMessage: search.isError ? errorMessage(search.error) : undefined,
    minSearchLength,
    retry: () => void search.refetch(),
    select: selectAsset,
  };
}
