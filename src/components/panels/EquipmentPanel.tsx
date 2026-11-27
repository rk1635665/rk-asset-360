import { Badge } from '@cognite/aura/components/badge';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';

import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import { useEquipmentPanelViewModel } from '@/viewmodels/useEquipmentPanelViewModel';

import { LimitNote } from '../LimitNote';
import { Panel } from '../Panel';

/** Equipment installed on the asset (FR-012). */
export function EquipmentPanel({ asset, className }: { asset: InstanceRef; className?: string }) {
  const vm = useEquipmentPanelViewModel(asset);

  return (
    <Panel
      title="Equipment"
      status={vm.status}
      errorMessage={vm.errorMessage}
      onRetry={vm.retry}
      emptyTitle="No equipment"
      emptyDescription="No equipment is linked to this asset in CDF."
      className={className}
    >
      <div className="space-y-4">
      {vm.isTruncated ? <LimitNote shown={vm.items.length} noun="pieces of equipment" /> : null}
      <ItemGroup aria-label="Equipment">
        {vm.items.map((item) => (
          <Item key={refKey(item.ref)}>
            <ItemContent>
              <ItemTitle>{item.name}</ItemTitle>
              <ItemDescription>
                {[item.manufacturer, item.serialNumber && `S/N ${item.serialNumber}`].filter(Boolean).join(' · ') ||
                  item.description ||
                  item.ref.externalId}
              </ItemDescription>
            </ItemContent>
            {item.equipmentTypeName ? <Badge variant="secondary">{item.equipmentTypeName}</Badge> : null}
          </Item>
        ))}
      </ItemGroup>
      </div>
    </Panel>
  );
}
