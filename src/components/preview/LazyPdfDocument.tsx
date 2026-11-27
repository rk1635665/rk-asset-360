import { Loader } from '@cognite/aura/components/loader';
import { lazy, Suspense } from 'react';

import type { PdfRenderProps } from './pdfRenderer';

// pdf.js is large; load it only when someone opens a PDF.
const PdfDocument = lazy(() => import('./PdfDocument'));

/** The PDF viewer, code-split so pdf.js stays out of the main bundle. */
export function LazyPdfDocument(props: PdfRenderProps) {
  return (
    <Suspense
      fallback={
        <div role="status" className="flex h-full items-center justify-center gap-2 text-muted-foreground">
          <Loader size={20} />
          Loading PDF viewer…
        </div>
      }
    >
      <PdfDocument {...props} />
    </Suspense>
  );
}
