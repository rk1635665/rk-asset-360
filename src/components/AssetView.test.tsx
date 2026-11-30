import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { stubElementSizeForVirtualLists } from '@/__mocks__/layout';
import { createWrapper, makeHostApi, stateWithAsset } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { AssetView } from './AssetView';

const PUMP = ref('pump');

describe(AssetView.name, () => {
  stubElementSizeForVirtualLists();
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
    services.assets.retrieve.mockResolvedValue({ ref: PUMP, name: 'Pump 101', tags: [], aliases: [], path: [] });
  });

  it('shows the asset heading, the key figures and every overview card on one page', async () => {
    render(<AssetView asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByRole('heading', { level: 1, name: 'Pump 101' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Key figures' })).toBeInTheDocument();
    const titles = ['Sensor trends', 'Recent maintenance', 'Maintenance timeline', 'Hierarchy', 'Documents', 'Equipment'];
    for (const title of titles) {
      expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument();
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens a detail dialog from a block title, syncs it to the host and closes it', async () => {
    services.equipment.listForAsset.mockResolvedValue(listing([{ ref: ref('motor'), name: 'Motor' }]));
    const api = makeHostApi();
    render(<AssetView asset={PUMP} />, { wrapper: createWrapper({ services, api, initialState: stateWithAsset('pump') }) });

    await userEvent.click(await screen.findByRole('button', { name: 'Equipment' }));

    const dialog = await screen.findByRole('dialog', { name: 'Equipment' });
    expect(await within(dialog).findByText('Motor')).toBeInTheDocument();
    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"dialog":"equipment"'));

    await userEvent.click(within(dialog).getByRole('button', { name: 'Close equipment' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"dialog":null'));
  });

  it('restores an open dialog from the shared link', async () => {
    render(<AssetView asset={PUMP} />, {
      wrapper: createWrapper({ services, initialState: stateWithAsset('pump', { dialog: 'activities' }) }),
    });

    expect(await screen.findByRole('dialog', { name: 'Maintenance activities' })).toBeInTheDocument();
  });

  it('contains a crashing panel and keeps the others', async () => {
    // Arrange: a render-time failure inside the documents panel (not a fetch error).
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    services.files.listForAsset.mockResolvedValue({ items: [JSON.parse('{"name":"broken.pdf"}')], isTruncated: false });

    render(<AssetView asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('Documents stopped working')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Equipment' })).toBeInTheDocument();
    consoleError.mockRestore();
  });

  it('restores the hierarchy dialog from the shared link', async () => {
    render(<AssetView asset={PUMP} />, {
      wrapper: createWrapper({ services, initialState: stateWithAsset('pump', { dialog: 'hierarchy' }) }),
    });

    expect(await screen.findByRole('dialog', { name: 'Hierarchy' })).toBeInTheDocument();
  });
});
