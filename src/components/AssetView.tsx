import {
  SegmentedControl,
  SegmentedControlButton,
  SegmentedControlList,
} from '@cognite/aura/components/segmented-control';
import type { ReactElement } from 'react';

import type { InstanceRef } from '@/domain/instance';
import { isPanelId, PANEL_OPTIONS } from '@/state/viewState';
import type { PanelId } from '@/state/viewState';
import { useAssetViewState } from '@/state/viewStateContext';

import { PanelErrorBoundary } from './PanelErrorBoundary';
import { ActivitiesPanel } from './panels/ActivitiesPanel';
import { EquipmentPanel } from './panels/EquipmentPanel';
import { FilesPanel } from './panels/FilesPanel';
import { HierarchyPanel } from './panels/HierarchyPanel';
import { OverviewPanel } from './panels/OverviewPanel';
import { TimeSeriesPanel } from './panels/TimeSeriesPanel';

type DetailPanel = {
  id: Exclude<PanelId, 'all'>;
  title: string;
  className?: string;
  render: (asset: InstanceRef, className?: string) => ReactElement;
};

const DETAIL_PANELS: DetailPanel[] = [
  {
    id: 'trends',
    title: 'Sensor trends',
    className: 'lg:col-span-2',
    render: (asset, className) => <TimeSeriesPanel asset={asset} className={className} />,
  },
  { id: 'activities', title: 'Maintenance activities', render: (asset) => <ActivitiesPanel asset={asset} /> },
  { id: 'equipment', title: 'Equipment', render: (asset) => <EquipmentPanel asset={asset} /> },
  {
    id: 'files',
    title: 'Documents',
    className: 'lg:col-span-2',
    render: (asset, className) => <FilesPanel asset={asset} className={className} />,
  },
];

/** The one-asset view: overview, hierarchy and the four data panels. */
export function AssetView({ asset }: { asset: InstanceRef }) {
  const { state, setPanel } = useAssetViewState();
  const visible = DETAIL_PANELS.filter((panel) => state.panel === 'all' || state.panel === panel.id);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <PanelErrorBoundary title="Overview" className="lg:col-span-2">
          <OverviewPanel asset={asset} className="lg:col-span-2" />
        </PanelErrorBoundary>
        <PanelErrorBoundary title="Hierarchy">
          <HierarchyPanel asset={asset} />
        </PanelErrorBoundary>
      </div>
      <SegmentedControl
        value={state.panel}
        onValueChange={(value: unknown) => {
          if (isPanelId(value)) setPanel(value);
        }}
      >
        <SegmentedControlList aria-label="Show panels">
          {PANEL_OPTIONS.map((option) => (
            <SegmentedControlButton key={option.value} value={option.value}>
              {option.label}
            </SegmentedControlButton>
          ))}
        </SegmentedControlList>
      </SegmentedControl>
      <div className="grid gap-6 lg:grid-cols-2">
        {visible.map((panel) => (
          <div key={panel.id} className={state.panel === 'all' ? 'contents' : 'lg:col-span-2'}>
            <PanelErrorBoundary title={panel.title} className={panel.className}>
              {panel.render(asset, panel.className)}
            </PanelErrorBoundary>
          </div>
        ))}
      </div>
    </div>
  );
}
