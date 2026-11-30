import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostApi, stateWithAsset } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { DocumentPreviewDialog } from './DocumentPreviewDialog';

const PUMP = ref('pump');

describe(DocumentPreviewDialog.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
    services.files.listForAsset.mockResolvedValue(
      listing([{ ref: ref('sheet'), name: 'Datasheet.pdf', mimeType: 'application/pdf', isUploaded: true }])
    );
    services.files.getContent.mockResolvedValue({ kind: 'pdf', data: new Uint8Array([1, 2]) });
  });

  it('stays closed when no document is open', () => {
    render(<DocumentPreviewDialog asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('previews the open document and clears it from the host state on close', async () => {
    const api = makeHostApi();
    render(<DocumentPreviewDialog asset={PUMP} />, {
      wrapper: createWrapper({ services, api, initialState: stateWithAsset('pump', { file: ref('sheet') }) }),
    });

    expect(await screen.findByRole('dialog', { name: 'Datasheet.pdf' })).toHaveTextContent('application/pdf');
    expect(await screen.findByText('PDF Datasheet.pdf (2 bytes)')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Close datasheet.pdf' }));

    await waitFor(() =>
      expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"file":null'))
    );
  });
});
