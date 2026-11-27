import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbPageButton,
  BreadcrumbSeparator,
} from '@cognite/aura/components/breadcrumb';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';
import { Fragment } from 'react';

import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import { useHierarchyViewModel } from '@/viewmodels/useHierarchyViewModel';

import { Panel } from '../Panel';
import { RowButton } from '../RowButton';

/** Where the asset sits: ancestors and direct children (FR-004). */
export function HierarchyPanel({ asset, className }: { asset: InstanceRef; className?: string }) {
  const { status, assetName, ancestors, children, hasMoreChildren, errorMessage, retry, select } =
    useHierarchyViewModel(asset);

  return (
    <Panel
      title="Hierarchy"
      status={status}
      errorMessage={errorMessage}
      onRetry={retry}
      emptyTitle="No parent or child assets"
      emptyDescription="This asset isn't part of a hierarchy."
      className={className}
    >
      <div className="space-y-4">
        <Breadcrumb aria-label="Asset path">
          <BreadcrumbList>
            {ancestors.map((ancestor) => (
              <Fragment key={refKey(ancestor.ref)}>
                <BreadcrumbItem>
                  <BreadcrumbPageButton onClick={() => select(ancestor.ref)}>{ancestor.name}</BreadcrumbPageButton>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </Fragment>
            ))}
            <BreadcrumbItem>
              <BreadcrumbPage>{assetName}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        {children.length > 0 ? (
          <div>
            <h3 className="pb-2 text-sm text-muted-foreground">
              {children.length}
              {hasMoreChildren ? '+' : ''} child {children.length === 1 ? 'asset' : 'assets'}
            </h3>
            <ItemGroup aria-label="Child assets">
              {children.map((child) => (
                <Item key={refKey(child.ref)}>
                  <RowButton onClick={() => select(child.ref)}>
                    <ItemContent>
                      <ItemTitle>{child.name}</ItemTitle>
                      {child.description ? <ItemDescription>{child.description}</ItemDescription> : null}
                    </ItemContent>
                  </RowButton>
                </Item>
              ))}
            </ItemGroup>
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
