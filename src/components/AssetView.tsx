import type { ReactElement } from 'react';

import type { InstanceRef } from '@/domain/instance';
import { cn } from '@/lib/utils';
import type { DialogId } from '@/state/viewState';
import { useAssetViewState } from '@/state/viewStateContext';

import { AssetHeader } from './AssetHeader';
import { DetailDialog } from './DetailDialog';
import { DocumentPreviewDialog } from './DocumentPreviewDialog';
import { KpiStrip } from './KpiStrip';
import { enterMotion } from './motion';
import { PanelErrorBoundary } from './PanelErrorBoundary';
import { ActivitiesPanel } from './panels/ActivitiesPanel';
import { ActivityTimelinePanel } from './panels/ActivityTimelinePanel';
import { EquipmentPanel } from './panels/EquipmentPanel';
import { FilesPanel } from './panels/FilesPanel';
import { HierarchyPanel } from './panels/HierarchyPanel';
import { TimeSeriesPanel } from './panels/TimeSeriesPanel';

type DialogSpec = {
  title: string;
  description: string;
  render: (asset: InstanceRef) => ReactElement;
};

const DIALOGS: Record<DialogId, DialogSpec> = {
  trends: {
    title: 'Sensor trends',
    description: 'Every time series linked to this asset, with maintenance activities marked.',
    render: (asset) => <TimeSeriesPanel asset={asset} variant="bare" />,
  },
  activities: {
    title: 'Maintenance activities',
    description: 'Work orders and other activities, newest first.',
    render: (asset) => <ActivitiesPanel asset={asset} variant="bare" />,
  },
  timeline: {
    title: 'Maintenance timeline',
    description: 'Activities per year, split by status.',
    render: (asset) => <ActivityTimelinePanel asset={asset} variant="bare" />,
  },
  hierarchy: {
    title: 'Hierarchy',
    description: 'Where this asset sits, and the assets below it. Select one to open it.',
    render: (asset) => <HierarchyPanel asset={asset} variant="bare" />,
  },
  equipment: {
    title: 'Equipment',
    description: 'Equipment installed on this asset.',
    render: (asset) => <EquipmentPanel asset={asset} variant="bare" />,
  },
  files: {
    title: 'Documents',
    description: 'Files linked to this asset, and files that mention it.',
    render: (asset) => <FilesPanel asset={asset} variant="bare" />,
  },
};

type SlotProps = { title: string; index: number; className?: string; children: ReactElement };

function Slot({ title, index, className, children }: SlotProps) {
  return (
    <div className={cn('min-w-0', enterMotion(index), className)}>
      <PanelErrorBoundary title={title} className="h-full">
        {children}
      </PanelErrorBoundary>
    </div>
  );
}

/**
 * The one-asset overview: header and key figures, then raised blocks with at
 * most two per row and every chart on a row of its own. Every block title
 * opens a detail dialog over the page (host-synced).
 */
export function AssetView({ asset }: { asset: InstanceRef }) {
  const { state, openDialog } = useAssetViewState();
  const open = state.dialog ? DIALOGS[state.dialog] : undefined;

  return (
    <div className="space-y-4">
      <div className={enterMotion(0)}>
        <PanelErrorBoundary title="Asset">
          <AssetHeader asset={asset} />
        </PanelErrorBoundary>
      </div>
      <KpiStrip asset={asset} />
      {/* At most two blocks per row; charts get a row of their own. */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Slot title="Sensor trends" index={1} className="lg:col-span-2">
          <TimeSeriesPanel asset={asset} className="h-full" />
        </Slot>
        <Slot title="Recent maintenance" index={2}>
          <ActivitiesPanel asset={asset} className="h-full" />
        </Slot>
        <Slot title="Hierarchy" index={3}>
          <HierarchyPanel asset={asset} className="h-full" />
        </Slot>
        <Slot title="Maintenance timeline" index={4} className="lg:col-span-2">
          <ActivityTimelinePanel asset={asset} className="h-full" />
        </Slot>
        <Slot title="Documents" index={5}>
          <FilesPanel asset={asset} className="h-full" />
        </Slot>
        <Slot title="Equipment" index={6}>
          <EquipmentPanel asset={asset} className="h-full" />
        </Slot>
      </div>
      <DetailDialog
        open={open !== undefined}
        onClose={() => openDialog(null)}
        title={open?.title ?? ''}
        description={open?.description}
      >
        {open ? <PanelErrorBoundary title={open.title}>{open.render(asset)}</PanelErrorBoundary> : null}
      </DetailDialog>
      <DocumentPreviewDialog asset={asset} />
    </div>
  );
}
