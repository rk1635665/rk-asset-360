import { Alert, AlertActions, AlertButton, AlertDescription, AlertTitle } from '@cognite/aura/components/alert';
import { Badge } from '@cognite/aura/components/badge';
import { Button } from '@cognite/aura/components/button';
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from '@cognite/aura/components/empty-state';
import { Skeleton } from '@cognite/aura/components/skeleton';
import { IconSparkles } from '@tabler/icons-react';

import type { InstanceRef } from '@/domain/instance';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useAssetOverviewViewModel } from '@/viewmodels/useAssetOverviewViewModel';
import type { DataFreshness } from '@/viewmodels/useAssetOverviewViewModel';

import { SURFACE } from './surface';

function FreshnessBadge({ freshness }: { freshness: DataFreshness }) {
  if (freshness.kind === 'live') return <Badge variant="success">Live data</Badge>;
  if (freshness.kind === 'stale') {
    return (
      <Badge variant="warning">
        {freshness.lastDataAt === undefined ? 'No sensor data' : `Data stale since ${formatDate(freshness.lastDataAt)}`}
      </Badge>
    );
  }
  return null;
}

/**
 * The selected asset as the page heading (FR-003, FR-024): name, description,
 * status and identifiers, plus the Atlas briefing action. Empty fields are
 * left out rather than shown as dashes.
 */
export function AssetHeader({ asset }: { asset: InstanceRef }) {
  const vm = useAssetOverviewViewModel(asset);

  if (vm.status === 'loading') {
    return (
      <div role="status" aria-label="Loading asset" className="space-y-3">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-5 w-full max-w-[37.5rem]" />
        <Skeleton className="h-5 w-48" />
      </div>
    );
  }

  if (vm.status === 'error') {
    return (
      <Alert variant="error">
        <AlertTitle>Couldn&apos;t load the asset</AlertTitle>
        <AlertDescription>{vm.errorMessage ?? 'Something went wrong.'}</AlertDescription>
        <AlertActions>
          <AlertButton onClick={vm.retry}>Try again</AlertButton>
        </AlertActions>
      </Alert>
    );
  }

  if (!vm.asset) {
    return (
      <EmptyState type="no-results">
        <EmptyStateTitle as="h1">Asset not found</EmptyStateTitle>
        <EmptyStateDescription>
          It may have been deleted, or you may not have access to it. Search for another asset.
        </EmptyStateDescription>
      </EmptyState>
    );
  }

  const details = vm.asset;
  const facts = [
    { label: 'External ID', value: asset.externalId },
    { label: 'Source ID', value: details.sourceId },
    { label: 'Source system', value: vm.sourceName },
    { label: 'Updated in source', value: details.sourceUpdatedTime ? formatDate(details.sourceUpdatedTime) : undefined },
    { label: 'Root asset', value: vm.rootName },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));

  return (
    <header className={cn(SURFACE, 'flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between')}>
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight break-words">{details.name}</h1>
          <FreshnessBadge freshness={vm.freshness} />
        </div>
        {details.description ? <p className="max-w-[37.5rem] text-muted-foreground">{details.description}</p> : null}
        {vm.assetClassName || vm.assetTypeName || details.aliases.length > 0 || details.tags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {vm.assetClassName ? <Badge variant="decorative-2">{vm.assetClassName}</Badge> : null}
            {vm.assetTypeName ? <Badge variant="decorative-4">{vm.assetTypeName}</Badge> : null}
            {details.aliases.map((alias) => (
              <Badge key={`alias-${alias}`} variant="secondary">
                {alias}
              </Badge>
            ))}
            {details.tags.map((tag) => (
              <Badge key={`tag-${tag}`} variant="decorative-3">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}
        <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {facts.map((fact) => (
            <div key={fact.label} className="flex gap-1.5">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd className="font-medium break-all">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
        <Button variant="secondary" onClick={vm.briefInAtlas} disabled={vm.isBriefing}>
          <IconSparkles aria-hidden />
          {vm.isBriefing ? 'Opening Atlas…' : 'Brief me with Atlas'}
        </Button>
        {vm.briefErrorMessage ? (
          <p role="alert" className="text-sm text-critical-foreground-strong">
            Couldn&apos;t open Atlas: {vm.briefErrorMessage}
          </p>
        ) : null}
      </div>
    </header>
  );
}
