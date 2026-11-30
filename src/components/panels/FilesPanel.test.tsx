import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, stateWithAsset } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { AssetDetails } from '@/domain/models';

import { DocumentPreviewDialog } from '../DocumentPreviewDialog';

import { FilesPanel } from './FilesPanel';

const PUMP = ref('pump');

describe(FilesPanel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('opens a preview in a dialog, closes it, and marks files that are not uploaded', async () => {
    services.files.listForAsset.mockResolvedValue(
      listing([
        {
          ref: ref('sheet'),
          name: 'Datasheet.pdf',
          mimeType: 'application/pdf',
          isUploaded: true,
          category: ref('cat'),
        },
        { ref: ref('draft'), name: 'Draft.docx', isUploaded: false },
      ])
    );
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:cat', 'Datasheet']]));
    services.files.getContent.mockResolvedValue({ kind: 'pdf', data: new Uint8Array([1, 2, 3]) });
    render(<FilesWithPreview />, { wrapper: createWrapper({ services, initialState: stateWithAsset('pump') }) });

    expect(await screen.findByText('Not uploaded')).toBeInTheDocument();
    expect(await screen.findByText('Datasheet · application/pdf')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Preview Draft.docx' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Preview Datasheet.pdf' }));

    const dialog = await screen.findByRole('dialog', { name: 'Datasheet.pdf' });
    expect(await within(dialog).findByText('PDF Datasheet.pdf (3 bytes)')).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Close datasheet.pdf' }));

    await waitFor(() => expect(screen.queryByText('PDF Datasheet.pdf (3 bytes)')).not.toBeInTheDocument());
  });

  it('says when the list hit the server limit', async () => {
    services.files.listForAsset.mockResolvedValue(listing([{ ref: ref('a'), name: 'a.pdf', isUploaded: true }], true));

    render(<FilesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText(/^Showing the first 1 documents/)).toBeInTheDocument();
  });

  it('explains when no files are linked and says when nothing mentions the asset either', async () => {
    services.assets.retrieve.mockResolvedValue(asset('23-TT-92532'));

    render(<FilesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('No documents linked.')).toBeInTheDocument();
    expect(await screen.findByText('No documents mention 23-TT-92532 either.')).toBeInTheDocument();
    expect(services.files.searchByText).toHaveBeenCalledWith('23-TT-92532');
  });

  it('suggests documents that mention the asset and previews them', async () => {
    services.assets.retrieve.mockResolvedValue(asset('23-TT-92532'));
    services.files.searchByText.mockResolvedValue([
      { ref: ref('pid'), name: 'P&ID 23-TT-92532.pdf', isUploaded: true },
    ]);
    services.files.getContent.mockResolvedValue({ kind: 'pdf', data: new Uint8Array([1]) });
    render(<FilesWithPreview />, { wrapper: createWrapper({ services, initialState: stateWithAsset('pump') }) });

    const related = await screen.findByRole('list', { name: 'Possibly related documents' });
    expect(related).toHaveTextContent('P&ID 23-TT-92532.pdf');

    await userEvent.click(screen.getByRole('button', { name: 'Preview P&ID 23-TT-92532.pdf' }));

    expect(await screen.findByText('PDF P&ID 23-TT-92532.pdf (1 bytes)')).toBeInTheDocument();
  });

  it('keeps the panel usable when the suggestion search fails', async () => {
    services.assets.retrieve.mockResolvedValue(asset('23-TT-92532'));
    services.files.searchByText.mockRejectedValue(new Error('Search down'));

    render(<FilesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText(/look for related documents/)).toBeInTheDocument();
  });
});

function FilesWithPreview() {
  return (
    <>
      <FilesPanel asset={PUMP} />
      <DocumentPreviewDialog asset={PUMP} />
    </>
  );
}

function asset(name: string): AssetDetails {
  return { ref: PUMP, name, tags: [], aliases: [], path: [] };
}
