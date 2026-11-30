import { IconChartLine } from '@tabler/icons-react';

import type { InstanceRef } from '@/domain/instance';
import { useAssetViewState } from '@/state/viewStateContext';
import { useTimeSeriesPanelViewModel } from '@/viewmodels/useTimeSeriesPanelViewModel';

import { Panel } from '../Panel';
import type { PanelVariant } from '../Panel';

import { TrendsDetail } from './TrendsDetail';
import { TrendsSummary } from './TrendsSummary';
import { RangeControl } from './TrendViews';

/** Sensor trends and latest values (FR-005 to FR-008, FR-021). */
export function TimeSeriesPanel({
  asset,
  variant = 'card',
  className,
}: {
  asset: InstanceRef;
  variant?: PanelVariant;
  className?: string;
}) {
  // In a pop-up the panel lists everything, so it asks for the full read.
  const vm = useTimeSeriesPanelViewModel(asset, variant === 'bare' ? 'full' : 'overview');
  const { openDialog } = useAssetViewState();

  return (
    <Panel
      title="Sensor trends"
      description={
        variant === 'card'
          ? vm.status === 'ready'
            ? `${vm.rows.length} linked series · maintenance marked`
            : 'Time series linked to this asset'
          : 'Time series linked to this asset, with maintenance activities marked'
      }
      headerEnd={<RangeControl vm={vm} />}
      icon={IconChartLine}
      accent="bg-decorative-3-background text-decorative-3-foreground"
      onOpen={variant === 'card' ? () => openDialog('trends') : undefined}
      status={vm.status}
      errorMessage={vm.errorMessage}
      onRetry={vm.retry}
      emptyTitle="No time series"
      emptyDescription="No sensor data is linked to this asset in CDF."
      compactEmpty={variant === 'card'}
      variant={variant}
      className={className}
    >
      {variant === 'card' ? <TrendsSummary vm={vm} /> : <TrendsDetail vm={vm} />}
    </Panel>
  );
}
