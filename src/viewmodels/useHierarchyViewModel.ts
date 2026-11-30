import { refKey, sameRef } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { AssetSummary } from '@/domain/models';
import { errorMessage } from '@/lib/format';
import { useAssetViewState } from '@/state/viewStateContext';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';
import { useAssetQuery, useChildrenQuery, useLabelNamesQuery } from './queries';
import type { ReadDepth } from './queries';

export type HierarchyViewModel = {
  status: PanelStatus;
  assetName: string;
  /** Root first, excluding the asset itself. */
  ancestors: { ref: InstanceRef; name: string }[];
  children: AssetSummary[];
  hasMoreChildren: boolean;
  errorMessage?: string;
  retry: () => void;
  /** Navigates to a related asset. */
  select: (asset: InstanceRef) => void;
};

/** Hierarchy panel (FR-004): ancestors from CogniteAsset.path and direct children. */
export function useHierarchyViewModel(asset: InstanceRef, depth: ReadDepth = 'overview'): HierarchyViewModel {
  const { selectAsset } = useAssetViewState();

  const details = useAssetQuery(asset);
  const children = useChildrenQuery(asset, depth);

  const ancestorRefs = (details.data?.path ?? []).filter((ref) => !sameRef(ref, asset));
  const ancestorNames = useLabelNamesQuery(ancestorRefs);

  const ancestors = ancestorRefs.map((ref) => ({
    ref,
    name: ancestorNames.data?.get(refKey(ref)) ?? ref.externalId,
  }));
  const childItems = children.data?.items ?? [];
  const failed = [details, children].find((query) => query.isError);

  return {
    status: toPanelStatus([details, children], ancestors.length === 0 && childItems.length === 0),
    assetName: details.data?.name ?? asset.externalId,
    ancestors,
    children: childItems,
    hasMoreChildren: children.data?.isTruncated ?? false,
    errorMessage: failed ? errorMessage(failed.error) : undefined,
    retry: () => {
      if (details.isError) void details.refetch();
      if (children.isError) void children.refetch();
    },
    select: selectAsset,
  };
}
