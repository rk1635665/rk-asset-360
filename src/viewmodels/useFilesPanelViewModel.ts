import { useQuery } from '@tanstack/react-query';

import { refKey, sameRef, uniqueRefs } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { FileItem } from '@/domain/models';
import { errorMessage } from '@/lib/format';
import { useServices } from '@/services/ServicesContext';
import { useAssetViewState } from '@/state/viewStateContext';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';

export type FileRow = FileItem & { categoryName?: string };

export type FilesPanelViewModel = {
  status: PanelStatus;
  items: FileRow[];
  /** True when the read hit the server limit and more files may exist. */
  isTruncated: boolean;
  /** The document open in the preview, if it belongs to this asset and is uploaded. */
  openFile?: FileRow;
  open: (file: FileRow) => void;
  close: () => void;
  errorMessage?: string;
  retry: () => void;
};

/** Documents panel (FR-013, FR-014). The open document is host-synced. */
export function useFilesPanelViewModel(asset: InstanceRef): FilesPanelViewModel {
  const { files, labels } = useServices();
  const { state, openFile } = useAssetViewState();

  const list = useQuery({ queryKey: ['files', refKey(asset)], queryFn: () => files.listForAsset(asset) });
  const items = list.data?.items ?? [];

  const categoryRefs = uniqueRefs(items.flatMap((item) => (item.category ? [item.category] : [])));
  const categoryNames = useQuery({
    queryKey: ['labels', ...categoryRefs.map(refKey)],
    enabled: categoryRefs.length > 0,
    queryFn: () => labels.getNames(categoryRefs),
  });

  const rows = items.map((item) => ({
    ...item,
    categoryName: item.category ? (categoryNames.data?.get(refKey(item.category)) ?? item.category.externalId) : undefined,
  }));

  return {
    status: toPanelStatus([list], rows.length === 0),
    items: rows,
    isTruncated: list.data?.isTruncated ?? false,
    openFile: rows.find((row) => row.isUploaded && sameRef(row.ref, state.file)),
    open: (file) => {
      if (file.isUploaded) openFile(file.ref);
    },
    close: () => openFile(null),
    errorMessage: list.isError ? errorMessage(list.error) : undefined,
    retry: () => void list.refetch(),
  };
}
