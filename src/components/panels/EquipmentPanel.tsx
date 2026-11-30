import { Badge } from '@cognite/aura/components/badge';
import { Button } from '@cognite/aura/components/button';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';
import { IconCpu } from '@tabler/icons-react';

import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import { useAssetViewState } from '@/state/viewStateContext';
import { useEquipmentPanelViewModel } from '@/viewmodels/useEquipmentPanelViewModel';

import { LimitNote } from '../LimitNote';
import { Panel } from '../Panel';
import type { PanelVariant } from '../Panel';

import { CARD_ITEM_COUNT } from './limits';

/** Equipment installed on the asset (FR-012). */
export function EquipmentPanel({
  asset,
  variant = 'card',
  className,
}: {
  asset: InstanceRef;
  variant?: PanelVariant;
  className?: string;
}) {
  // In a pop-up the panel lists everything, so it asks for the full read.
  const vm = useEquipmentPanelViewModel(asset, variant === 'bare' ? 'full' : 'overview');
  const { openDialog } = useAssetViewState();
  const items = variant === 'card' ? vm.items.slice(0, CARD_ITEM_COUNT) : vm.items;

  return (
    <Panel
      title="Equipment"
      icon={IconCpu}
      accent="bg-decorative-6-background text-decorative-6-foreground"
      onOpen={variant === 'card' ? () => openDialog('equipment') : undefined}
      description={variant === 'card' && vm.items.length > 0 ? `${vm.items.length} installed` : undefined}
      status={vm.status}
      errorMessage={vm.errorMessage}
      onRetry={vm.retry}
      emptyTitle="No equipment"
      emptyDescription="No equipment is linked to this asset in CDF."
      compactEmpty
      variant={variant}
      className={className}
    >
      <div className="space-y-3">
        {vm.isTruncated && variant === 'bare' ? <LimitNote shown={vm.items.length} noun="pieces of equipment" /> : null}
        <ItemGroup aria-label="Equipment">
          {items.map((item) => (
            <Item key={refKey(item.ref)}>
              <ItemContent className="min-w-0">
                <ItemTitle className="block truncate">{item.name}</ItemTitle>
                <ItemDescription className="truncate">
                  {[item.manufacturer, item.serialNumber && `S/N ${item.serialNumber}`].filter(Boolean).join(' · ') ||
                    item.description ||
                    item.ref.externalId}
                </ItemDescription>
              </ItemContent>
              {item.equipmentTypeName ? <Badge variant="secondary">{item.equipmentTypeName}</Badge> : null}
            </Item>
          ))}
        </ItemGroup>
        {variant === 'card' && vm.items.length > CARD_ITEM_COUNT ? (
          <Button variant="secondary" size="sm" className="w-full" onClick={() => openDialog('equipment')}>
            View all {vm.items.length} equipment
          </Button>
        ) : null}
      </div>
    </Panel>
  );
}
