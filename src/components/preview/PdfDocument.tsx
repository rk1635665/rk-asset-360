import { Alert, AlertDescription } from '@cognite/aura/components/alert';
import { Button } from '@cognite/aura/components/button';
import { Loader } from '@cognite/aura/components/loader';
import { useMemo, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

import { useElementWidth } from '@/lib/useElementWidth';

import type { PdfRenderProps } from './pdfRenderer';

// Bundled with the app, so it loads from 'self' under the Flows CSP (worker-src 'self' blob:).
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

/** Paged PDF preview fitted to the container width. Loaded lazily (see lazyPdfRenderer). */
export default function PdfDocument({ data, name }: PdfRenderProps) {
  const [pageCount, setPageCount] = useState(0);
  const [page, setPage] = useState(1);
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  // pdf.js transfers the buffer to its worker; give it a copy so re-renders still have the bytes.
  const file = useMemo(() => ({ data: data.slice() }), [data]);

  return (
    <div className="flex h-full flex-col">
      {pageCount > 1 ? (
        <div className="flex items-center justify-end gap-3 border-b border-border p-2">
          <Button size="sm" variant="ghost" onClick={() => setPage((current) => current - 1)} disabled={page <= 1}>
            Previous page
          </Button>
          <span className="text-sm tabular-nums" aria-live="polite">
            Page {page} of {pageCount}
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setPage((current) => current + 1)}
            disabled={page >= pageCount}
          >
            Next page
          </Button>
        </div>
      ) : null}
      <div ref={containerRef} className="min-h-0 flex-1 overflow-auto">
        <Document
          file={file}
          onLoadSuccess={({ numPages }) => {
            setPageCount(numPages);
            setPage(1);
          }}
          loading={
            <div role="status" className="flex items-center justify-center gap-2 p-6 text-muted-foreground">
              <Loader size={20} />
              Rendering {name}…
            </div>
          }
          error={
            <Alert variant="error">
              <AlertDescription>Couldn&apos;t render {name}. Open it in a new tab instead.</AlertDescription>
            </Alert>
          }
        >
          <Page pageNumber={page} width={width > 0 ? width : undefined} renderAnnotationLayer={false} />
        </Document>
      </div>
    </div>
  );
}
