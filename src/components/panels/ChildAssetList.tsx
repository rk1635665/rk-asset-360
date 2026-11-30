import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';

import { refKey } from '@/domain/instance';
import type { HierarchyViewModel } from '@/viewmodels/useHierarchyViewModel';

import { RowButton } from '../RowButton';

/** Child assets as rows that open the child. */
export function ChildAssetList({ vm, limit }: { vm: HierarchyViewModel; limit?: number }) {
  const shown = limit === undefined ? vm.children : vm.children.slice(0, limit);
  return (
    <ItemGroup aria-label="Child assets">
      {shown.map((child) => (
        <Item key={refKey(child.ref)}>
          <RowButton onClick={() => vm.select(child.ref)} aria-label={`Open ${child.name}`}>
            <ItemContent className="min-w-0">
              <ItemTitle className="block truncate">{child.name}</ItemTitle>
              {child.description ? <ItemDescription className="truncate">{child.description}</ItemDescription> : null}
            </ItemContent>
          </RowButton>
        </Item>
      ))}
    </ItemGroup>
  );
}
