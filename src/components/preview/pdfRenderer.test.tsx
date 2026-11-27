import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PdfRendererContext, useRenderPdf } from './pdfRenderer';
import type { RenderPdf } from './pdfRenderer';

describe(useRenderPdf.name, () => {
  it('returns the provided renderer', () => {
    const renderPdf: RenderPdf = () => null;

    const { result } = renderHook(() => useRenderPdf(), {
      wrapper: ({ children }) => <PdfRendererContext.Provider value={renderPdf}>{children}</PdfRendererContext.Provider>,
    });

    expect(result.current).toBe(renderPdf);
  });

  it('throws outside the provider', () => {
    // Arrange: silence React's error log for the expected render failure.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useRenderPdf())).toThrow('inside PdfRendererContext.Provider');
    consoleError.mockRestore();
  });
});
