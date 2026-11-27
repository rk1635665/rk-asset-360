import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { LazyPdfDocument } from './LazyPdfDocument';

// vi.mock is needed here: the real PdfDocument loads pdf.js (canvas + worker),
// which happy-dom can't run. This test only checks the lazy-loading wrapper.
vi.mock('./PdfDocument', () => ({
  default: ({ name }: { name: string }) => <p>Viewer for {name}</p>,
}));

describe(LazyPdfDocument.name, () => {
  it('shows a loading state, then the lazily loaded viewer', async () => {
    render(<LazyPdfDocument data={new Uint8Array([1])} name="Manual.pdf" />);

    expect(screen.getByText('Loading PDF viewer…')).toBeInTheDocument();
    expect(await screen.findByText('Viewer for Manual.pdf')).toBeInTheDocument();
  });
});
