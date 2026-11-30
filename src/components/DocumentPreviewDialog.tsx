import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import { useFilesPanelViewModel } from '@/viewmodels/useFilesPanelViewModel';

import { DetailDialog } from './DetailDialog';
import { DocumentPreview } from './preview/DocumentPreview';

/** The open document, previewed in a large dialog over whatever the user was looking at (FR-014). */
export function DocumentPreviewDialog({ asset }: { asset: InstanceRef }) {
  const vm = useFilesPanelViewModel(asset);
  const file = vm.openFile;

  return (
    <DetailDialog
      open={file !== undefined}
      onClose={vm.close}
      title={file?.name ?? 'Document'}
      description={[file?.categoryName, file?.mimeType].filter(Boolean).join(' · ') || undefined}
      size="document"
    >
      {file ? (
        <div className="h-full min-h-[60vh] overflow-hidden rounded-md border border-default">
          <DocumentPreview key={refKey(file.ref)} file={file} />
        </div>
      ) : null}
    </DetailDialog>
  );
}
