import { Button } from '@cognite/aura/components/button';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';

import { formatCount, formatDate } from '@/lib/format';
import { useAssetViewState } from '@/state/viewStateContext';
import type { ActivitiesPanelViewModel } from '@/viewmodels/useActivitiesPanelViewModel';

import { ActivityStatusBadge } from './ActivityStatusBadge';

/** The newest few activities, without scrolling (overview card). */
export function RecentActivities({ vm }: { vm: ActivitiesPanelViewModel }) {
  const { openDialog } = useAssetViewState();
  return (
    <div className="space-y-3">
      <ItemGroup aria-label="Recent activities">
        {vm.recent.map((row) => (
          <Item key={row.id}>
            <ItemContent className="min-w-0">
              <ItemTitle className="block truncate" title={row.name}>
                {row.title}
              </ItemTitle>
              <ItemDescription className="truncate">
                {[formatDate(row.start), row.workOrder].filter(Boolean).join(' · ')}
              </ItemDescription>
            </ItemContent>
            <ActivityStatusBadge status={row.status} />
          </Item>
        ))}
      </ItemGroup>
      <Button variant="secondary" size="sm" className="w-full" onClick={() => openDialog('activities')}>
        View all {formatCount(vm.totalCount ?? vm.loadedCount)} activities
      </Button>
    </div>
  );
}
