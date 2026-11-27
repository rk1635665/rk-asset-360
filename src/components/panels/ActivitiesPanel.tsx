import { Alert, AlertDescription } from '@cognite/aura/components/alert';
import { Badge } from '@cognite/aura/components/badge';
import { Button } from '@cognite/aura/components/button';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';

import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import { formatDateRange } from '@/lib/format';
import { useActivitiesPanelViewModel } from '@/viewmodels/useActivitiesPanelViewModel';
import type { ActivityRow, ActivityStatus } from '@/viewmodels/useActivitiesPanelViewModel';

import { Panel } from '../Panel';

const STATUS_BADGES: Record<ActivityStatus, { label: string; variant: 'archived' | 'inProgress' | 'secondary' }> = {
  completed: { label: 'Completed', variant: 'archived' },
  planned: { label: 'Planned', variant: 'inProgress' },
  'no-end-date': { label: 'No end date', variant: 'secondary' },
};

function describeActivity(activity: ActivityRow): string {
  const dates = activity.startTime
    ? formatDateRange({ start: activity.startTime, end: activity.endTime })
    : `Planned ${formatDateRange({ start: activity.scheduledStartTime, end: activity.scheduledEndTime })}`;
  return [activity.sourceId, dates, activity.description].filter(Boolean).join(' · ');
}

/** Maintenance history (FR-009 to FR-011). */
export function ActivitiesPanel({ asset, className }: { asset: InstanceRef; className?: string }) {
  const vm = useActivitiesPanelViewModel(asset);

  return (
    <Panel
      title="Maintenance activities"
      description="Work orders and other activities, newest first"
      status={vm.status}
      errorMessage={vm.errorMessage}
      onRetry={vm.retry}
      emptyTitle="No activities"
      emptyDescription="No work orders or other activities are linked to this asset in CDF."
      className={className}
    >
      <div className="space-y-4">
        <ItemGroup aria-label="Activities">
          {vm.items.map((activity) => {
            const badge = STATUS_BADGES[activity.status];
            return (
              <Item key={refKey(activity.ref)}>
                <ItemContent>
                  <ItemTitle>{activity.name}</ItemTitle>
                  <ItemDescription>{describeActivity(activity)}</ItemDescription>
                </ItemContent>
                <Badge variant={badge.variant}>{badge.label}</Badge>
              </Item>
            );
          })}
        </ItemGroup>
        {vm.loadMoreErrorMessage ? (
          <Alert variant="error">
            <AlertDescription>Couldn&apos;t load more activities: {vm.loadMoreErrorMessage}</AlertDescription>
          </Alert>
        ) : null}
        {vm.hasMore ? (
          <Button variant="secondary" onClick={vm.loadMore} disabled={vm.isLoadingMore}>
            {vm.isLoadingMore ? 'Loading…' : 'Load more activities'}
          </Button>
        ) : null}
      </div>
    </Panel>
  );
}
