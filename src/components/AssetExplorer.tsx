import { EmptyState, EmptyStateDescription, EmptyStateTitle } from '@cognite/aura/components/empty-state';

import { refKey } from '@/domain/instance';
import { useAssetViewState } from '@/state/viewStateContext';

import { AssetSearch } from './AssetSearch';
import { AssetView } from './AssetView';

/** Page layout: search on top, the selected asset below. */
export function AssetExplorer() {
  const { state } = useAssetViewState();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-[min(100%,var(--container-8xl))] space-y-8 px-6 py-8">
        <header className="space-y-4">
          <h1 className="text-2xl font-medium">My Asset 360</h1>
          <AssetSearch />
        </header>
        {state.asset ? (
          // Remount per asset so panels never show the previous asset's data.
          <AssetView key={refKey(state.asset)} asset={state.asset} />
        ) : (
          <EmptyState variant="full" type="new-object">
            <EmptyStateTitle as="h2">Find an asset to start</EmptyStateTitle>
            <EmptyStateDescription>
              Search for the asset flagged in the shift report. You&apos;ll see its trends, maintenance history,
              equipment and documents in one place.
            </EmptyStateDescription>
          </EmptyState>
        )}
      </div>
    </main>
  );
}
