import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@cognite/aura/chart';
import type { ChartConfig } from '@cognite/aura/chart';
import { DataGrid } from '@cognite/aura/data-grid';
import type { DataGridColumnDef } from '@cognite/aura/data-grid';
import { IconChartBar } from '@tabler/icons-react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';

import type { StatusTimelineBucket } from '@/domain/activity';
import type { InstanceRef } from '@/domain/instance';
import { useAssetViewState } from '@/state/viewStateContext';
import { useActivityTimelineViewModel } from '@/viewmodels/useActivityTimelineViewModel';
import type { ActivityTimelineViewModel } from '@/viewmodels/useActivityTimelineViewModel';

import { Panel } from '../Panel';
import type { PanelVariant } from '../Panel';

import { TimelineStats } from './TimelineStats';

// Status series use Aura's chart status tokens, matching the status badges.
const CONFIG: ChartConfig = {
  completed: { label: 'Completed', color: 'var(--color-chart-success-450)' },
  planned: { label: 'Planned', color: 'var(--color-chart-info-450)' },
  'no-end-date': { label: 'No end date', color: 'var(--color-chart-neutral-300)' },
};

const COLUMNS: DataGridColumnDef<StatusTimelineBucket>[] = [
  { id: 'year', header: 'Year', accessorKey: 'year', size: 90 },
  { id: 'total', header: 'Total', accessorKey: 'total', size: 90 },
  { id: 'completed', header: 'Completed', accessorKey: 'completed', size: 110 },
  { id: 'planned', header: 'Planned', accessorKey: 'planned', size: 100 },
  { id: 'no-end-date', header: 'No end date', accessorKey: 'no-end-date', size: 120 },
];

function TimelineChart({ vm, tall }: { vm: ActivityTimelineViewModel; tall: boolean }) {
  return (
    <ChartContainer
      config={CONFIG}
      aria-label={`Maintenance timeline. ${vm.summary}`}
      className={tall ? 'h-72 w-full' : 'h-48 w-full'}
    >
      <BarChart data={vm.buckets} margin={{ left: 0, right: 0, top: 4, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="year" tickLine={false} minTickGap={8} />
        <YAxis width={28} allowDecimals={false} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="completed" stackId="status" fill="var(--color-completed)" isAnimationActive={false} />
        <Bar dataKey="planned" stackId="status" fill="var(--color-planned)" isAnimationActive={false} />
        <Bar
          dataKey="no-end-date"
          stackId="status"
          fill="var(--color-no-end-date)"
          radius={[3, 3, 0, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  );
}

/** How often the asset gets maintenance attention, per year and status (FR-022). */
export function ActivityTimelinePanel({
  asset,
  variant = 'card',
  className,
}: {
  asset: InstanceRef;
  variant?: PanelVariant;
  className?: string;
}) {
  const vm = useActivityTimelineViewModel(asset);
  const { openDialog } = useAssetViewState();
  const note = vm.isTruncated ? ' Based on the newest 1,000 activities.' : '';

  return (
    <Panel
      title="Maintenance timeline"
      description="Activities per year, by status"
      icon={IconChartBar}
      accent="bg-decorative-5-background text-decorative-5-foreground"
      onOpen={variant === 'card' ? () => openDialog('timeline') : undefined}
      status={vm.status}
      errorMessage={vm.errorMessage}
      onRetry={vm.retry}
      emptyTitle="No dated activities"
      emptyDescription="None of this asset's activities has a start date."
      compactEmpty
      variant={variant}
      className={className}
    >
      {variant === 'card' ? (
        <figure className="space-y-3">
          <TimelineStats stats={vm.stats} />
          <TimelineChart vm={vm} tall={false} />
          <figcaption className="text-sm text-muted-foreground">
            {vm.summary}
            {note}
          </figcaption>
        </figure>
      ) : (
        <div className="space-y-6">
          <TimelineStats stats={vm.stats} />
          <figure className="space-y-2">
            <TimelineChart vm={vm} tall />
            <figcaption className="text-sm text-muted-foreground">
              {vm.summary}
              {note}
            </figcaption>
          </figure>
          <DataGrid
            aria-label="Activities per year"
            data={[...vm.buckets].reverse()}
            columns={COLUMNS}
            getRowId={(row) => String(row.year)}
            enableSorting={false}
            columnGrow
            size="compact"
          />
        </div>
      )}
    </Panel>
  );
}
