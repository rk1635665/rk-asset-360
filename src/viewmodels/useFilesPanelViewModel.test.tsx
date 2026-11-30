import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, stateWithAsset } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { FileItem } from '@/domain/models';

import { useFilesPanelViewModel } from './useFilesPanelViewModel';

const MANUAL: FileItem = { ref: ref('manual'), name: 'Manual.pdf', isUploaded: true, category: ref('cat-manual') };
const DRAFT: FileItem = { ref: ref('draft'), name: 'Draft.pdf', isUploaded: false };

describe(useFilesPanelViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is loading while files are fetched', () => {
    services.files.listForAsset.mockReturnValue(pending());

    const { result } = renderHook(() => useFilesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    expect(result.current.status).toBe('loading');
  });

  it('returns files with category names', async () => {
    services.files.listForAsset.mockResolvedValue(listing([MANUAL, DRAFT]));
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:cat-manual', 'Manual']]));

    const { result } = renderHook(() => useFilesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.items[0]?.categoryName).toBe('Manual'));
    expect(result.current.status).toBe('ready');
  });

  it('suggests documents that mention the asset when none are linked', async () => {
    services.assets.retrieve.mockResolvedValue({ ref: ref('pump'), name: 'P-101', tags: [], aliases: [], path: [] });
    services.files.searchByText.mockResolvedValue([MANUAL]);

    const { result } = renderHook(() => useFilesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.related.status).toBe('ready'));
    expect(result.current.status).toBe('empty');
    expect(result.current.related).toMatchObject({
      searchText: 'P-101',
      items: [expect.objectContaining({ name: 'Manual.pdf' })],
    });
    expect(services.files.searchByText).toHaveBeenCalledWith('P-101');
  });

  it('does not look for suggestions when files are linked', async () => {
    services.assets.retrieve.mockResolvedValue({ ref: ref('pump'), name: 'P-101', tags: [], aliases: [], path: [] });
    services.files.listForAsset.mockResolvedValue(listing([MANUAL]));

    const { result } = renderHook(() => useFilesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.related.status).toBe('idle');
    expect(services.files.searchByText).not.toHaveBeenCalled();
  });

  it('reports a failed suggestion search without failing the panel', async () => {
    services.assets.retrieve.mockResolvedValue({ ref: ref('pump'), name: 'P-101', tags: [], aliases: [], path: [] });
    services.files.searchByText.mockRejectedValue(new Error('Down'));

    const { result } = renderHook(() => useFilesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.related.status).toBe('error'));
    expect(result.current.status).toBe('empty');
  });

  it('opens and closes an uploaded file', async () => {
    services.files.listForAsset.mockResolvedValue(listing([MANUAL]));
    const { result } = renderHook(() => useFilesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services, initialState: stateWithAsset('pump') }),
    });
    await waitFor(() => expect(result.current.status).toBe('ready'));

    act(() => result.current.open(result.current.items[0]));

    expect(result.current.openFile?.name).toBe('Manual.pdf');

    act(() => result.current.close());

    expect(result.current.openFile).toBeUndefined();
  });

  it('does not open a file that is not uploaded', async () => {
    services.files.listForAsset.mockResolvedValue(listing([DRAFT]));
    const { result } = renderHook(() => useFilesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });
    await waitFor(() => expect(result.current.status).toBe('ready'));

    act(() => result.current.open(result.current.items[0]));

    expect(result.current.openFile).toBeUndefined();
  });

  it('restores the open file from the host state', async () => {
    services.files.listForAsset.mockResolvedValue(listing([MANUAL]));

    const { result } = renderHook(() => useFilesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services, initialState: stateWithAsset('pump', { file: ref('manual') }) }),
    });

    await waitFor(() => expect(result.current.openFile?.name).toBe('Manual.pdf'));
  });

  it('is empty when there are no files', async () => {
    const { result } = renderHook(() => useFilesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('reports errors and retries', async () => {
    services.files.listForAsset.mockRejectedValueOnce(new Error('Forbidden')).mockResolvedValueOnce(listing([]));

    const { result } = renderHook(() => useFilesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Forbidden');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });
});
