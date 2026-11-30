import { useQuery } from '@tanstack/react-query';

import { useHostActions } from '@/host/hostActions';
import { useServices } from '@/services/ServicesContext';
import { useAssetViewState } from '@/state/viewStateContext';
import { useTheme } from '@/theme/theme';
import type { Theme } from '@/theme/theme';

import { assetQueryKey } from './queries';

export type AppTopbarViewModel = {
  /** Name of the open asset; undefined on the start page or while it loads. */
  assetName?: string;
  hasAsset: boolean;
  goHome: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  openAtlas: () => void;
};

/** Top bar (FR-025): app breadcrumb, open asset, theme and the Atlas launcher. */
export function useAppTopbarViewModel(): AppTopbarViewModel {
  const { assets } = useServices();
  const { openAtlas } = useHostActions();
  const { state, selectAsset } = useAssetViewState();
  const { theme, setTheme } = useTheme();
  const asset = state.asset;

  // Same key as the asset query the header uses, so this reads from the shared cache.
  const details = useQuery({
    queryKey: asset ? assetQueryKey(asset) : ['asset', 'none'],
    enabled: asset !== null,
    queryFn: () => (asset ? assets.retrieve(asset) : Promise.resolve(null)),
  });

  return {
    assetName: asset ? (details.data?.name ?? asset.externalId) : undefined,
    hasAsset: asset !== null,
    goHome: () => selectAsset(null),
    theme,
    setTheme,
    // Opening the sidebar is best effort; outside Fusion there is no sidebar to open.
    openAtlas: () => void openAtlas().catch(() => undefined),
  };
}
