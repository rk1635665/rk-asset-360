import { refKey, uniqueRefs } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { EquipmentInfo } from '@/domain/models';
import { errorMessage } from '@/lib/format';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';
import { useEquipmentQuery, useLabelNamesQuery } from './queries';
import type { ReadDepth } from './queries';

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
export function useEquipmentPanelViewModel(asset: InstanceRef, depth: ReadDepth = 'overview'): EquipmentPanelViewModel {
  const list = useEquipmentQuery(asset, depth);
  const items = list.data?.items ?? [];

  const typeRefs = uniqueRefs(items.flatMap((item) => (item.equipmentType ? [item.equipmentType] : [])));
  const typeNames = useLabelNamesQuery(typeRefs);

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
