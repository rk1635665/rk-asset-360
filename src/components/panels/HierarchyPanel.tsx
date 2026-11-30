import { IconSitemap } from '@tabler/icons-react';

import type { InstanceRef } from '@/domain/instance';
import { useAssetViewState } from '@/state/viewStateContext';
import { useHierarchyViewModel } from '@/viewmodels/useHierarchyViewModel';

import { Panel } from '../Panel';
import type { PanelVariant } from '../Panel';

import { HierarchyDetail } from './HierarchyDetail';
import { HierarchySummary } from './HierarchySummary';
import { childCount } from './hierarchyText';

/** Where the asset sits: ancestors and direct children (FR-004). */
export function HierarchyPanel({
  asset,
  variant = 'card',
  className,
}: {
  asset: InstanceRef;
  variant?: PanelVariant;
  className?: string;
}) {
  // In a pop-up the panel lists everything, so it asks for the full read.
  const vm = useHierarchyViewModel(asset, variant === 'bare' ? 'full' : 'overview');
  const { openDialog } = useAssetViewState();

  return (
    <Panel
      title="Hierarchy"
      // Counts only once loaded; while loading they would read "0 levels above".
      description={
        variant === 'card' && vm.status === 'ready'
          ? `${vm.ancestors.length} levels above · ${childCount(vm)}`
          : undefined
      }
      icon={IconSitemap}
      accent="bg-decorative-2-background text-decorative-2-foreground"
      onOpen={variant === 'card' ? () => openDialog('hierarchy') : undefined}
      status={vm.status}
      errorMessage={vm.errorMessage}
      onRetry={vm.retry}
      emptyTitle="No parent or child assets"
      emptyDescription="This asset isn't part of a hierarchy."
      compactEmpty
      variant={variant}
      className={className}
    >
      {variant === 'card' ? <HierarchySummary vm={vm} /> : <HierarchyDetail vm={vm} />}
    </Panel>
  );
}
