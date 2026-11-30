import { Alert, AlertActions, AlertButton, AlertDescription } from '@cognite/aura/components/alert';
import {
  SegmentedControl,
  SegmentedControlButton,
  SegmentedControlList,
} from '@cognite/aura/components/segmented-control';
import { Skeleton } from '@cognite/aura/components/skeleton';
import type { ReactNode } from 'react';

import { isTimeRange, TIME_RANGE_OPTIONS } from '@/domain/timeRange';
import type { TimeSeriesPanelViewModel } from '@/viewmodels/useTimeSeriesPanelViewModel';

/** The time range switch shared by the card and the dialog. */
export function RangeControl({ vm }: { vm: TimeSeriesPanelViewModel }) {
  return (
    <SegmentedControl
      value={vm.range}
      onValueChange={(value: unknown) => {
        if (isTimeRange(value)) vm.setRange(value);
      }}
    >
      <SegmentedControlList size="small" aria-label="Time range">
        {TIME_RANGE_OPTIONS.map((option) => (
          <SegmentedControlButton key={option.value} value={option.value} size="small">
            {option.label}
          </SegmentedControlButton>
        ))}
      </SegmentedControlList>
    </SegmentedControl>
  );
}

/** Loading and error states for the charts; renders the charts once they are ready. */
export function ChartsState({ vm, children }: { vm: TimeSeriesPanelViewModel; children: ReactNode }) {
  if (vm.chartStatus === 'loading') {
    return (
      <div role="status" aria-label="Loading trends">
        <Skeleton className="h-60 w-full" />
      </div>
    );
  }
  if (vm.chartStatus === 'error') {
    return (
      <Alert variant="error">
        <AlertDescription>Couldn&apos;t load trends: {vm.chartErrorMessage}</AlertDescription>
        <AlertActions>
          <AlertButton onClick={vm.retryCharts}>Try again</AlertButton>
        </AlertActions>
      </Alert>
    );
  }
  return <>{children}</>;
}
