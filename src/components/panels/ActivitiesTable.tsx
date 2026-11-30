import {
  SegmentedControl,
  SegmentedControlButton,
  SegmentedControlList,
} from '@cognite/aura/components/segmented-control';
import { DataGrid, DataGridFooter, DataGridPagination } from '@cognite/aura/data-grid';
import type { DataGridColumnDef } from '@cognite/aura/data-grid';

import { formatCount, formatDate, formatDuration } from '@/lib/format';
import { isActivityFilter } from '@/state/viewState';
import type { ActivityFilter } from '@/state/viewState';
import type { ActivitiesPanelViewModel, ActivityRow } from '@/viewmodels/useActivitiesPanelViewModel';

import { ActivityStatusBadge } from './ActivityStatusBadge';
import { ACTIVITY_PAGE_SIZE } from './limits';

const FILTERS: { value: ActivityFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'planned', label: 'Planned' },
  { value: 'no-end-date', label: 'No end date' },
];

const COLUMNS: DataGridColumnDef<ActivityRow>[] = [
  { id: 'title', header: 'Activity', accessorKey: 'title', size: 360, cell: ({ row }) => row.original.title },
  {
    id: 'workOrder',
    header: 'Work order',
    accessorKey: 'workOrder',
    size: 140,
    cell: ({ row }) => row.original.workOrder ?? '—',
  },
  {
    id: 'start',
    header: 'Start',
    size: 120,
    accessorFn: (row) => row.start,
    cell: ({ row }) => formatDate(row.original.start),
  },
  {
    id: 'end',
    header: 'End',
    size: 120,
    accessorFn: (row) => row.end,
    cell: ({ row }) => formatDate(row.original.end),
  },
  {
    id: 'duration',
    header: 'Duration',
    size: 100,
    accessorFn: (row) => row.durationMs,
    cell: ({ row }) => formatDuration(row.original.durationMs),
  },
  {
    id: 'status',
    header: 'Status',
    size: 130,
    accessorKey: 'status',
    cell: ({ row }) => <ActivityStatusBadge status={row.original.status} />,
  },
];

/** The full history as a paginated table, with a status filter (dialog view). */
export function ActivitiesTable({ vm }: { vm: ActivitiesPanelViewModel }) {
  return (
    <div className="space-y-4">
      {vm.isTruncated ? (
        <p className="text-sm text-muted-foreground">
          Showing the newest {formatCount(vm.loadedCount)}
          {vm.totalCount === undefined ? '' : ` of ${formatCount(vm.totalCount)}`} activities linked in CDF.
        </p>
      ) : null}
      <SegmentedControl
        value={vm.filter}
        onValueChange={(value: unknown) => {
          if (isActivityFilter(value)) vm.setFilter(value);
        }}
      >
        <SegmentedControlList size="small" aria-label="Filter activities by status">
          {FILTERS.map((filter) => (
            <SegmentedControlButton key={filter.value} value={filter.value} size="small">
              {filter.label} ({vm.statusCounts[filter.value]})
            </SegmentedControlButton>
          ))}
        </SegmentedControlList>
      </SegmentedControl>
      <DataGrid
        // Remount when the filter changes so the table starts again at page 1.
        key={vm.filter}
        aria-label="Activities"
        data={vm.rows}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        getSubRows={(row) => (row.related.length > 0 ? row.related : undefined)}
        enableSorting={false}
        columnGrow
        size="compact"
        defaultPagination={{ pageIndex: 0, pageSize: ACTIVITY_PAGE_SIZE }}
        emptyState={{
          title: 'No matching activities',
          description: 'No activity has this status. Choose another filter.',
        }}
      >
        <DataGridFooter>
          <DataGridPagination showPageSizeSelect={false} />
        </DataGridFooter>
      </DataGrid>
      <p className="text-xs text-muted-foreground">
        Activities on the same work order are grouped; expand a row to see the others.
      </p>
    </div>
  );
}
