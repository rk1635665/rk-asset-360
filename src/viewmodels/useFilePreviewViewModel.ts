import { useMutation, useQuery } from '@tanstack/react-query';

import { refKey } from '@/domain/instance';
import type { FileContent, FileItem } from '@/domain/models';
import { useHostActions } from '@/host/hostActions';
import { errorMessage } from '@/lib/format';
import { useServices } from '@/services/ServicesContext';

export type FilePreviewStatus = 'loading' | 'error' | 'ready';

export type FilePreviewViewModel = {
  status: FilePreviewStatus;
  content?: FileContent;
  errorMessage?: string;
  retry: () => void;
  /** Opens the file in a new browser tab through the host. */
  openInNewTab: () => void;
  isOpening: boolean;
  openErrorMessage?: string;
};

/** In-app document preview (FR-014): downloads the file once and hands the bytes to the right renderer. */
export function useFilePreviewViewModel(file: FileItem): FilePreviewViewModel {
  const { files } = useServices();
  const { openExternal } = useHostActions();

  const content = useQuery({
    queryKey: ['file-content', refKey(file.ref)],
    queryFn: () => files.getContent(file),
    // Download links expire; don't keep large file bytes around once the preview closes.
    gcTime: 0,
  });

  const open = useMutation({
    mutationFn: async () => openExternal(await files.getDownloadUrl(file.ref)),
  });

  return {
    status: content.isPending ? 'loading' : content.isError ? 'error' : 'ready',
    content: content.data,
    errorMessage: content.isError ? errorMessage(content.error) : undefined,
    retry: () => void content.refetch(),
    openInNewTab: () => open.mutate(),
    isOpening: open.isPending,
    openErrorMessage: open.isError ? errorMessage(open.error) : undefined,
  };
}
