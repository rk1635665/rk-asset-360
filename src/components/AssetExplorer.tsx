import { EmptyState, EmptyStateDescription, EmptyStateTitle } from '@cognite/aura/components/empty-state';
import { Skeleton } from '@cognite/aura/components/skeleton';
import { lazy, Suspense } from 'react';

import { refKey } from '@/domain/instance';
import { useAssetViewState } from '@/state/viewStateContext';

import { AppTopbar } from './AppTopbar';
import { AssetHistoryNav } from './AssetHistoryNav';
import { AssetSearch } from './AssetSearch';
import { enterMotion } from './motion';
import { PAGE_BACKGROUND } from './surface';

// The asset view holds the charts and the activities table; load it only once an
// asset is open so the top bar and search appear without that code.
const AssetView = lazy(() => import('./AssetView').then((module) => ({ default: module.AssetView })));

const assetViewFallback = (
  <div role="status" aria-label="Loading asset view" className="space-y-6">
    <Skeleton className="h-9 w-72" />
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
      {['a', 'b', 'c', 'd', 'e', 'f'].map((key) => (
        <Skeleton key={key} className="h-24 w-full" />
      ))}
    </div>
    <Skeleton className="h-96 w-full" />
  </div>
);

/** Page layout: the Topbar, search, then the selected asset on a muted page surface. */
export function AssetExplorer() {
  const { state } = useAssetViewState();

  return (
    <div className={`flex min-h-screen flex-col text-base-foreground ${PAGE_BACKGROUND}`}>
      <AppTopbar />
      <main className="mx-auto w-full max-w-[min(100%,var(--container-8xl))] flex-1 space-y-6 px-6 py-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <AssetSearch />
          <AssetHistoryNav />
        </div>
        {state.asset ? (
          // Remount per asset so panels never show the previous asset's data.
          <Suspense fallback={assetViewFallback}>
            <AssetView key={refKey(state.asset)} asset={state.asset} />
          </Suspense>
        ) : (
          <div className={enterMotion(1)}>
            <EmptyState variant="full" type="new-object">
              <EmptyStateTitle as="h1">Find an asset to start</EmptyStateTitle>
              <EmptyStateDescription>
                Search for the asset flagged in the shift report. You&apos;ll see its trends, maintenance history,
                equipment and documents in one place.
              </EmptyStateDescription>
            </EmptyState>
          </div>
        )}
      </main>
    </div>
  );
}
