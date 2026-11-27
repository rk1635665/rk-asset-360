import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import PdfDocument from './PdfDocument';

// vi.mock is needed here: react-pdf drives pdf.js, which needs a real canvas and a
// web worker that happy-dom doesn't provide. The fake keeps react-pdf's contract
// (Document calls onLoadSuccess, Page receives pageNumber/width).
vi.mock('react-pdf', () => ({
  pdfjs: { GlobalWorkerOptions: {} },
  Document: ({
    children,
    onLoadSuccess,
    file,
  }: {
    children: ReactNode;
    onLoadSuccess: (pdf: { numPages: number }) => void;
    file: { data: Uint8Array };
  }) => (
    <div>
      <button type="button" onClick={() => onLoadSuccess({ numPages: file.data.length })}>
        Simulate load
      </button>
      {children}
    </div>
  ),
  Page: ({ pageNumber, width }: { pageNumber: number; width?: number }) => (
    <p>
      Rendered page {pageNumber}
      {width ? ` at ${width}px` : ''}
    </p>
  ),
}));

describe('PdfDocument', () => {
  it('renders the first page and pages through a multi-page document', async () => {
    render(<PdfDocument data={new Uint8Array([1, 2, 3])} name="Manual.pdf" />);

    expect(screen.getByText('Rendered page 1')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Simulate load' }));

    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));

    expect(screen.getByText('Rendered page 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }));

    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
  });

  it('hides page controls for a single-page document', async () => {
    render(<PdfDocument data={new Uint8Array([1])} name="One.pdf" />);

    await userEvent.click(screen.getByRole('button', { name: 'Simulate load' }));

    expect(screen.queryByRole('button', { name: 'Next page' })).not.toBeInTheDocument();
  });
});
