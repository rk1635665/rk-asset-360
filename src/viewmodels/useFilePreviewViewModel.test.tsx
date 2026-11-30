import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostActions } from '@/__mocks__/providers';
import { makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { FileItem } from '@/domain/models';

import { useFilePreviewViewModel } from './useFilePreviewViewModel';

const MANUAL: FileItem = { ref: ref('manual'), name: 'Manual.pdf', mimeType: 'application/pdf', isUploaded: true };

describe(useFilePreviewViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is loading while the file downloads', () => {
    services.files.getContent.mockReturnValue(pending());

    const { result } = renderHook(() => useFilePreviewViewModel(MANUAL), { wrapper: createWrapper({ services }) });

    expect(result.current.status).toBe('loading');
  });

  it('returns the file content', async () => {
    services.files.getContent.mockResolvedValue({ kind: 'pdf', data: new Uint8Array([1]) });

    const { result } = renderHook(() => useFilePreviewViewModel(MANUAL), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(services.files.getContent).toHaveBeenCalledWith(MANUAL);
    expect(result.current.content).toEqual({ kind: 'pdf', data: new Uint8Array([1]) });
  });

  it('reports a download error and retries', async () => {
    services.files.getContent
      .mockRejectedValueOnce(new Error('HTTP 403'))
      .mockResolvedValueOnce({ kind: 'unsupported' });

    const { result } = renderHook(() => useFilePreviewViewModel(MANUAL), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('HTTP 403');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('ready'));
  });

  it('opens the file in a new tab through the host', async () => {
    const hostActions = makeHostActions();

    const { result } = renderHook(() => useFilePreviewViewModel(MANUAL), {
      wrapper: createWrapper({ services, hostActions }),
    });
    act(() => result.current.openInNewTab());

    await waitFor(() => expect(hostActions.openExternal).toHaveBeenCalledWith('https://files.cognite.test/doc'));
    expect(services.files.getDownloadUrl).toHaveBeenCalledWith(ref('manual'));
  });

  it('reports when opening in a new tab fails', async () => {
    services.files.getDownloadUrl.mockRejectedValue(new Error('Forbidden'));

    const { result } = renderHook(() => useFilePreviewViewModel(MANUAL), { wrapper: createWrapper({ services }) });
    act(() => result.current.openInNewTab());

    await waitFor(() => expect(result.current.openErrorMessage).toBe('Forbidden'));
    expect(result.current.isOpening).toBe(false);
  });
});
