import { Skeleton } from '@cognite/aura/components/skeleton';
import {
  IconAlertTriangle,
  IconCalendarEvent,
  IconChartLine,
  IconClockHour4,
  IconCpu,
  IconFileText,
  IconTool,
} from '@tabler/icons-react';
import type { Icon } from '@tabler/icons-react';

import type { InstanceRef } from '@/domain/instance';
import { cn } from '@/lib/utils';
import { useAssetKpisViewModel } from '@/viewmodels/useAssetKpisViewModel';
import type { KpiId } from '@/viewmodels/useAssetKpisViewModel';

import { enterMotion, HOVER_TRANSITION } from './motion';
import { SURFACE } from './surface';

type TileStyle = { icon: Icon; accent: string };

// Metric tiles use decorative accents (Aura); status colour is reserved for the stale warning.
const TILE_STYLES: Record<KpiId, TileStyle> = {
  'last-data': { icon: IconClockHour4, accent: 'bg-decorative-2-background text-decorative-2-foreground' },
  series: { icon: IconChartLine, accent: 'bg-decorative-3-background text-decorative-3-foreground' },
  activities: { icon: IconTool, accent: 'bg-decorative-4-background text-decorative-4-foreground' },
  'last-maintenance': { icon: IconCalendarEvent, accent: 'bg-decorative-5-background text-decorative-5-foreground' },
  equipment: { icon: IconCpu, accent: 'bg-decorative-6-background text-decorative-6-foreground' },
  documents: { icon: IconFileText, accent: 'bg-decorative-1-background text-decorative-1-foreground' },
};

/** Key figures for the asset at a glance (FR-020). */
export function KpiStrip({ asset }: { asset: InstanceRef }) {
  const { tiles, open } = useAssetKpisViewModel(asset);

  return (
    <section aria-label="Key figures">
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {tiles.map((tile, index) => {
          const style = TILE_STYLES[tile.id];
          const TileIcon = tile.isWarning ? IconAlertTriangle : style.icon;
          return (
            <li key={tile.id} aria-busy={tile.status === 'loading'} className={cn('min-w-0', enterMotion(index))}>
              {/* Each tile opens the detail it summarises; a card-sized target is easier to hit than a link. */}
              <button
                type="button"
                onClick={() => open(tile.dialog)}
                className={cn(
                  SURFACE,
                  'flex h-full w-full min-w-0 cursor-pointer flex-col gap-2 px-4 py-3 text-left outline-none hover:border-emphasized hover:shadow-md focus-visible:shadow-focus-ring',
                  HOVER_TRANSITION
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex size-7 shrink-0 items-center justify-center rounded-md',
                      tile.isWarning ? 'bg-warning-background text-warning-foreground' : style.accent
                    )}
                  >
                    <TileIcon className="size-4" aria-hidden />
                  </span>
                  <span className="truncate text-sm text-muted-foreground">{tile.label}</span>
                </div>
                {tile.status === 'loading' ? (
                  <div className="space-y-1.5">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                ) : (
                  <div className="min-w-0">
                    <p className="truncate text-xl font-semibold tabular-nums">
                      {tile.status === 'error' ? 'Unavailable' : tile.value}
                    </p>
                    <p
                      className={cn(
                        'truncate text-xs',
                        tile.isWarning ? 'text-warning-foreground-strong' : 'text-muted-foreground'
                      )}
                    >
                      {tile.status === 'error' ? 'Couldn’t load' : tile.detail}
                    </p>
                  </div>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
