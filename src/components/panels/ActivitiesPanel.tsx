import { IconTool } from '@tabler/icons-react';

import type { InstanceRef } from '@/domain/instance';
import { formatCount } from '@/lib/format';
import { useAssetViewState } from '@/state/viewStateContext';
import { useActivitiesPanelViewModel } from '@/viewmodels/useActivitiesPanelViewModel';
import type { ActivitiesPanelViewModel } from '@/viewmodels/useActivitiesPanelViewModel';

import { Panel } from '../Panel';
import type { PanelVariant } from '../Panel';

import { ActivitiesTable } from './ActivitiesTable';
import { RecentActivities } from './RecentActivities';

function describeActivities(vm: ActivitiesPanelViewModel): string {
  if (vm.totalCount === undefined) return 'Work orders and other activities, newest first';
  const loaded = vm.isTruncated ? ` · showing the newest ${formatCount(vm.loadedCount)}` : '';
  return `${formatCount(vm.totalCount)} linked in CDF${loaded}`;
}

/** Maintenance history (FR-009 to FR-011a, FR-020). */
export function ActivitiesPanel({
  asset,
  variant = 'card',
  className,
}: {
  asset: InstanceRef;
  variant?: PanelVariant;
  className?: string;
}) {
  // In a pop-up the panel lists everything, so it asks for the full read.
  const vm = useActivitiesPanelViewModel(asset, variant === 'bare' ? 'full' : 'overview');
  const { openDialog } = useAssetViewState();

  return (
    <Panel
      icon={IconTool}
      accent="bg-decorative-4-background text-decorative-4-foreground"
      onOpen={variant === 'card' ? () => openDialog('activities') : undefined}
      title={variant === 'card' ? 'Recent maintenance' : 'Maintenance activities'}
      description={describeActivities(vm)}
      status={vm.status}
      errorMessage={vm.errorMessage}
      onRetry={vm.retry}
      emptyTitle="No activities"
      emptyDescription="No work orders or other activities are linked to this asset in CDF."
      compactEmpty={variant === 'card'}
      variant={variant}
      className={className}
    >
      {variant === 'card' ? <RecentActivities vm={vm} /> : <ActivitiesTable vm={vm} />}
    </Panel>
  );
}
