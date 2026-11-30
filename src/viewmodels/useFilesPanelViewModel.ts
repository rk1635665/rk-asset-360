import { refKey, sameRef, uniqueRefs } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { FileItem } from '@/domain/models';
import { errorMessage } from '@/lib/format';
import { useAssetViewState } from '@/state/viewStateContext';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';
import { useAssetQuery, useFilesQuery, useLabelNamesQuery, useRelatedFilesQuery } from './queries';
import type { ReadDepth } from './queries';

export type FileRow = FileItem & { categoryName?: string };

export type RelatedFilesState = {
  status: 'idle' | 'loading' | 'error' | 'ready';
  items: FileRow[];
  /** The text the suggestions were found with (the asset name). */
  searchText?: string;
};

export type FilesPanelViewModel = {
  status: PanelStatus;
  items: FileRow[];
  /** True when the read hit the server limit and more files may exist. */
  isTruncated: boolean;
  /** Documents that mention the asset by name; only looked up when nothing is linked (FR-023). */
  related: RelatedFilesState;
  /** The document open in the preview, if it belongs to this asset (or its suggestions) and is uploaded. */
  openFile?: FileRow;
  open: (file: FileRow) => void;
  close: () => void;
  errorMessage?: string;
  retry: () => void;
};

/** Documents panel (FR-013, FR-014, FR-023). The open document is host-synced. */
export function useFilesPanelViewModel(asset: InstanceRef, depth: ReadDepth = 'overview'): FilesPanelViewModel {
  const { state, openFile } = useAssetViewState();

  const list = useFilesQuery(asset, depth);
  const items = list.data?.items ?? [];
  const details = useAssetQuery(asset);
  const searchText = details.data?.name;

  const needsSuggestions = list.isSuccess && items.length === 0 && Boolean(searchText);
  const suggestions = useRelatedFilesQuery(asset, searchText, needsSuggestions);

  const suggested = needsSuggestions ? (suggestions.data ?? []) : [];
  const categoryRefs = uniqueRefs([...items, ...suggested].flatMap((item) => (item.category ? [item.category] : [])));
  const categoryNames = useLabelNamesQuery(categoryRefs);

  const withCategory = (item: FileItem): FileRow => ({
    ...item,
    categoryName: item.category
      ? (categoryNames.data?.get(refKey(item.category)) ?? item.category.externalId)
      : undefined,
  });
  const rows = items.map(withCategory);
  const relatedRows = suggested.map(withCategory);

  let relatedStatus: RelatedFilesState['status'] = 'idle';
  if (needsSuggestions) {
    if (suggestions.isError) relatedStatus = 'error';
    else if (suggestions.isPending) relatedStatus = 'loading';
    else relatedStatus = 'ready';
  }

  return {
    status: toPanelStatus([list], rows.length === 0),
    items: rows,
    isTruncated: list.data?.isTruncated ?? false,
    related: { status: relatedStatus, items: relatedRows, searchText: needsSuggestions ? searchText : undefined },
    openFile: [...rows, ...relatedRows].find((row) => row.isUploaded && sameRef(row.ref, state.file)),
    open: (file) => {
      if (file.isUploaded) openFile(file.ref);
    },
    close: () => openFile(null),
    errorMessage: list.isError ? errorMessage(list.error) : undefined,
    retry: () => void list.refetch(),
  };
}
