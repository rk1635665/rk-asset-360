import { Badge } from '@cognite/aura/components/badge';

import type { ActivityStatus } from '@/domain/activity';

// Status colours are semantic only (Aura): done = success, upcoming = in progress,
// unknown end = neutral.
const STATUS_BADGES: Record<ActivityStatus, { label: string; variant: 'success' | 'inProgress' | 'secondary' }> = {
  completed: { label: 'Completed', variant: 'success' },
  planned: { label: 'Planned', variant: 'inProgress' },
  'no-end-date': { label: 'No end date', variant: 'secondary' },
};

/** An activity's status in the same colours everywhere it appears. */
export function ActivityStatusBadge({ status }: { status: ActivityStatus }) {
  const badge = STATUS_BADGES[status];
  return <Badge variant={badge.variant}>{badge.label}</Badge>;
}
