import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbPageButton,
  BreadcrumbSeparator,
} from '@cognite/aura/components/breadcrumb';
import { Button } from '@cognite/aura/components/button';
import { Fragment } from 'react';

import { refKey } from '@/domain/instance';
import { useAssetViewState } from '@/state/viewStateContext';
import type { HierarchyViewModel } from '@/viewmodels/useHierarchyViewModel';

import { LINK_TEXT } from '../surface';

import { ChildAssetList } from './ChildAssetList';
import { childCount } from './hierarchyText';
import { CARD_ITEM_COUNT } from './limits';

/** Card: the path as a breadcrumb and the first few children. */
export function HierarchySummary({ vm }: { vm: HierarchyViewModel }) {
  const { openDialog } = useAssetViewState();
  return (
    <div className="space-y-4">
      <Breadcrumb aria-label="Asset path">
        <BreadcrumbList>
          {vm.ancestors.map((ancestor) => (
            <Fragment key={refKey(ancestor.ref)}>
              <BreadcrumbItem>
                <BreadcrumbPageButton className={LINK_TEXT} onClick={() => vm.select(ancestor.ref)}>
                  {ancestor.name}
                </BreadcrumbPageButton>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </Fragment>
          ))}
          <BreadcrumbItem>
            <BreadcrumbPage>{vm.assetName}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {vm.children.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm text-muted-foreground">{childCount(vm)}</h3>
          <ChildAssetList vm={vm} limit={CARD_ITEM_COUNT} />
          {vm.children.length > CARD_ITEM_COUNT ? (
            <Button variant="secondary" size="sm" className="w-full" onClick={() => openDialog('hierarchy')}>
              View all {childCount(vm)}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
