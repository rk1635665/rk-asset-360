import { useQuery } from '@tanstack/react-query';

import { refKey, sameRef } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { AssetSummary } from '@/domain/models';
import { errorMessage } from '@/lib/format';
import { useServices } from '@/services/ServicesContext';
import { useAssetViewState } from '@/state/viewStateContext';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';
import { assetQueryKey } from './useAssetOverviewViewModel';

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
export function useHierarchyViewModel(asset: InstanceRef): HierarchyViewModel {
  const { assets, labels } = useServices();
  const { selectAsset } = useAssetViewState();

  const details = useQuery({ queryKey: assetQueryKey(asset), queryFn: () => assets.retrieve(asset) });
  const children = useQuery({ queryKey: ['asset-children', refKey(asset)], queryFn: () => assets.listChildren(asset) });

  const ancestorRefs = (details.data?.path ?? []).filter((ref) => !sameRef(ref, asset));
  const ancestorNames = useQuery({
    queryKey: ['labels', ...ancestorRefs.map(refKey)],
    enabled: ancestorRefs.length > 0,
    queryFn: () => labels.getNames(ancestorRefs),
  });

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
