import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, stateWithAsset } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { FilesPanel } from './FilesPanel';

const PUMP = ref('pump');

describe(FilesPanel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('opens and closes a preview, and marks files that are not uploaded', async () => {
    services.files.listForAsset.mockResolvedValue(
      listing([
        { ref: ref('sheet'), name: 'Datasheet.pdf', mimeType: 'application/pdf', isUploaded: true, category: ref('cat') },
        { ref: ref('draft'), name: 'Draft.docx', isUploaded: false },
      ])
    );
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:cat', 'Datasheet']]));
    services.files.getContent.mockResolvedValue({ kind: 'pdf', data: new Uint8Array([1, 2, 3]) });
    render(<FilesPanel asset={PUMP} />, { wrapper: createWrapper({ services, initialState: stateWithAsset('pump') }) });

    expect(await screen.findByText('Not uploaded')).toBeInTheDocument();
    expect(await screen.findByText('Datasheet · application/pdf')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Preview Draft.docx' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Preview Datasheet.pdf' }));

    expect(await screen.findByText('PDF Datasheet.pdf (3 bytes)')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Close preview' }));

    expect(screen.queryByText('PDF Datasheet.pdf (3 bytes)')).not.toBeInTheDocument();
  });

  it('says when the list hit the server limit', async () => {
    services.files.listForAsset.mockResolvedValue(listing([{ ref: ref('a'), name: 'a.pdf', isUploaded: true }], true));

    render(<FilesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText(/^Showing the first 1 documents/)).toBeInTheDocument();
  });

  it('explains when no files are linked', async () => {
    render(<FilesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('No documents')).toBeInTheDocument();
  });
});
