import { useQuery } from '@tanstack/react-query';

import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { AssetDetails } from '@/domain/models';
import { errorMessage } from '@/lib/format';
import { useServices } from '@/services/ServicesContext';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';

export type AssetOverviewViewModel = {
  status: PanelStatus;
  asset?: AssetDetails;
  assetClassName?: string;
  assetTypeName?: string;
  errorMessage?: string;
  retry: () => void;
};

export function assetQueryKey(asset: InstanceRef) {
  return ['asset', refKey(asset)];
}

/** Overview panel (FR-003). Shares the asset query with the hierarchy panel. */
export function useAssetOverviewViewModel(asset: InstanceRef): AssetOverviewViewModel {
  const { assets, labels } = useServices();

  const details = useQuery({ queryKey: assetQueryKey(asset), queryFn: () => assets.retrieve(asset) });

  const classifiers = [details.data?.assetClass, details.data?.assetType].flatMap((item) => (item ? [item] : []));
  const names = useQuery({
    queryKey: ['labels', ...classifiers.map(refKey)],
    enabled: classifiers.length > 0,
    queryFn: () => labels.getNames(classifiers),
  });

  const data = details.data ?? undefined;
  const nameOf = (ref: InstanceRef | undefined) => (ref ? (names.data?.get(refKey(ref)) ?? ref.externalId) : undefined);

  return {
    status: toPanelStatus([details], details.data === null),
    asset: data,
    assetClassName: nameOf(data?.assetClass),
    assetTypeName: nameOf(data?.assetType),
    errorMessage: details.isError ? errorMessage(details.error) : undefined,
    retry: () => void details.refetch(),
  };
}
