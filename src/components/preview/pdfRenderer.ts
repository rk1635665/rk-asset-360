import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

export type PdfRenderProps = { data: Uint8Array; name: string };

/** Renders a PDF; injected so tests don't load pdf.js and the default can be lazy-loaded. */
export type RenderPdf = (props: PdfRenderProps) => ReactNode;

export const PdfRendererContext = createContext<RenderPdf | null>(null);

export function useRenderPdf(): RenderPdf {
  const render = useContext(PdfRendererContext);
  if (!render) throw new Error('useRenderPdf must be used inside PdfRendererContext.Provider');
  return render;
}
