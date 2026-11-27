import { useQuery } from '@tanstack/react-query';

import { refKey, uniqueRefs } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { EquipmentInfo } from '@/domain/models';
import { errorMessage } from '@/lib/format';
import { useServices } from '@/services/ServicesContext';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';

export type EquipmentRow = EquipmentInfo & { equipmentTypeName?: string };

export type EquipmentPanelViewModel = {
  status: PanelStatus;
  items: EquipmentRow[];
  /** True when the read hit the server limit and more equipment may exist. */
  isTruncated: boolean;
  errorMessage?: string;
  retry: () => void;
};

/** Equipment panel (FR-012). */
export function useEquipmentPanelViewModel(asset: InstanceRef): EquipmentPanelViewModel {
  const { equipment, labels } = useServices();

  const list = useQuery({ queryKey: ['equipment', refKey(asset)], queryFn: () => equipment.listForAsset(asset) });
  const items = list.data?.items ?? [];

  const typeRefs = uniqueRefs(items.flatMap((item) => (item.equipmentType ? [item.equipmentType] : [])));
  const typeNames = useQuery({
    queryKey: ['labels', ...typeRefs.map(refKey)],
    enabled: typeRefs.length > 0,
    queryFn: () => labels.getNames(typeRefs),
  });

  return {
    status: toPanelStatus([list], items.length === 0),
    items: items.map((item) => ({
      ...item,
      equipmentTypeName: item.equipmentType
        ? (typeNames.data?.get(refKey(item.equipmentType)) ?? item.equipmentType.externalId)
        : undefined,
    })),
    isTruncated: list.data?.isTruncated ?? false,
    errorMessage: list.isError ? errorMessage(list.error) : undefined,
    retry: () => void list.refetch(),
  };
}
