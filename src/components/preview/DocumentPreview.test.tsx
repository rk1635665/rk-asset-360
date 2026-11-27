import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostActions } from '@/__mocks__/providers';
import { makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { FileItem } from '@/domain/models';

import { DocumentPreview } from './DocumentPreview';

const FILE: FileItem = { ref: ref('doc'), name: 'Manual.pdf', isUploaded: true };

describe(DocumentPreview.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('shows progress while the file downloads', () => {
    services.files.getContent.mockReturnValue(pending());

    render(<DocumentPreview file={FILE} />, { wrapper: createWrapper({ services }) });

    expect(screen.getByText('Loading Manual.pdf…')).toBeInTheDocument();
  });

  it('hands PDFs to the injected renderer', async () => {
    services.files.getContent.mockResolvedValue({ kind: 'pdf', data: new Uint8Array([1, 2]) });

    render(<DocumentPreview file={FILE} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('PDF Manual.pdf (2 bytes)')).toBeInTheDocument();
  });

  it('shows images with the file name as alt text', async () => {
    services.files.getContent.mockResolvedValue({ kind: 'image', src: 'data:image/png;base64,AA==' });

    render(<DocumentPreview file={{ ...FILE, name: 'Photo.png' }} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByRole('img', { name: 'Photo.png' })).toHaveAttribute('src', 'data:image/png;base64,AA==');
  });

  it('shows text and says when only the start is shown', async () => {
    services.files.getContent.mockResolvedValue({ kind: 'text', text: 'line 1', isTruncated: true });

    render(<DocumentPreview file={{ ...FILE, name: 'log.txt' }} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('line 1')).toBeInTheDocument();
    expect(screen.getByText(/^Showing the start of the file/)).toBeInTheDocument();
  });

  it('shows full text without the truncation note', async () => {
    services.files.getContent.mockResolvedValue({ kind: 'text', text: 'all of it', isTruncated: false });

    render(<DocumentPreview file={{ ...FILE, name: 'log.txt' }} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('all of it')).toBeInTheDocument();
    expect(screen.queryByText(/^Showing the start of the file/)).not.toBeInTheDocument();
  });

  it('offers to open unsupported files in a new tab', async () => {
    const hostActions = makeHostActions();
    render(<DocumentPreview file={{ ...FILE, name: 'Report.docx' }} />, {
      wrapper: createWrapper({ services, hostActions }),
    });

    expect(await screen.findByText('Preview not available')).toBeInTheDocument();

    const [, openFromEmptyState] = screen.getAllByRole('button', { name: 'Open in new tab' });
    await userEvent.click(openFromEmptyState);

    await waitFor(() => expect(hostActions.openExternal).toHaveBeenCalledWith('https://files.cognite.test/doc'));
  });

  it('shows a download error with retry', async () => {
    services.files.getContent.mockRejectedValueOnce(new Error('HTTP 403')).mockResolvedValueOnce({ kind: 'unsupported' });
    render(<DocumentPreview file={FILE} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText("Couldn't load Manual.pdf: HTTP 403")).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Preview not available')).toBeInTheDocument();
  });

  it('shows when opening in a new tab fails', async () => {
    services.files.getDownloadUrl.mockRejectedValue(new Error('Forbidden'));
    render(<DocumentPreview file={FILE} />, { wrapper: createWrapper({ services }) });

    await userEvent.click(screen.getAllByRole('button', { name: 'Open in new tab' })[0]);

    expect(await screen.findByText("Couldn't open the file: Forbidden")).toBeInTheDocument();
  });
});
