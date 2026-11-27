import { Alert, AlertActions, AlertButton, AlertDescription } from '@cognite/aura/components/alert';
import { Button } from '@cognite/aura/components/button';
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle } from '@cognite/aura/components/empty-state';
import { Loader } from '@cognite/aura/components/loader';

import type { FileItem } from '@/domain/models';
import { useFilePreviewViewModel } from '@/viewmodels/useFilePreviewViewModel';

import { useRenderPdf } from './pdfRenderer';

/** Shows a CogniteFile in the app: PDFs, images and text, with "Open in new tab" for everything else (FR-014). */
export function DocumentPreview({ file }: { file: FileItem }) {
  const vm = useFilePreviewViewModel(file);
  const renderPdf = useRenderPdf();

  const openButton = (
    <Button size="sm" variant="secondary" onClick={vm.openInNewTab} disabled={vm.isOpening}>
      {vm.isOpening ? 'Opening…' : 'Open in new tab'}
    </Button>
  );

  let body;
  if (vm.status === 'loading') {
    body = (
      <div role="status" className="flex h-full items-center justify-center gap-2 text-muted-foreground">
        <Loader size={20} />
        Loading {file.name}…
      </div>
    );
  } else if (vm.status === 'error' || !vm.content) {
    body = (
      <Alert variant="error">
        <AlertDescription>
          Couldn&apos;t load {file.name}: {vm.errorMessage}
        </AlertDescription>
        <AlertActions>
          <AlertButton onClick={vm.retry}>Try again</AlertButton>
        </AlertActions>
      </Alert>
    );
  } else if (vm.content.kind === 'pdf') {
    body = renderPdf({ data: vm.content.data, name: file.name });
  } else if (vm.content.kind === 'image') {
    body = (
      <div className="flex h-full items-center justify-center overflow-auto">
        <img src={vm.content.src} alt={file.name} className="max-h-full max-w-full object-contain" />
      </div>
    );
  } else if (vm.content.kind === 'text') {
    body = (
      <div className="h-full overflow-auto">
        {vm.content.isTruncated ? (
          <p className="p-4 pb-0 text-sm text-muted-foreground">
            Showing the start of the file. Open it in a new tab to see all of it.
          </p>
        ) : null}
        <pre className="whitespace-pre-wrap break-words p-4 font-mono text-sm">{vm.content.text}</pre>
      </div>
    );
  } else {
    body = (
      <EmptyState type="unknown">
        <EmptyStateTitle as="h4">Preview not available</EmptyStateTitle>
        <EmptyStateDescription>
          {file.name} can&apos;t be shown in the app. Open it in a new tab to view or download it.
        </EmptyStateDescription>
        <EmptyStateActions>{openButton}</EmptyStateActions>
      </EmptyState>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-end gap-2 border-b border-border p-2">{openButton}</div>
      {vm.openErrorMessage ? (
        <Alert variant="error">
          <AlertDescription>Couldn&apos;t open the file: {vm.openErrorMessage}</AlertDescription>
        </Alert>
      ) : null}
      <div className="min-h-0 flex-1">{body}</div>
    </div>
  );
}
