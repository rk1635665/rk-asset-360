import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostApi } from '@/__mocks__/providers';
import { makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { AssetView } from './AssetView';

const PUMP = ref('pump');

describe(AssetView.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('shows every panel by default', async () => {
    render(<AssetView asset={PUMP} />, { wrapper: createWrapper({ services }) });

    for (const title of ['Overview', 'Hierarchy', 'Sensor trends', 'Maintenance activities', 'Equipment', 'Documents']) {
      expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument();
    }
  });

  it('focuses one detail panel and syncs the choice to the host', async () => {
    const api = makeHostApi();
    render(<AssetView asset={PUMP} />, { wrapper: createWrapper({ services, api }) });

    await userEvent.click(screen.getByRole('tab', { name: 'Equipment' }));

    expect(await screen.findByRole('heading', { name: 'Equipment' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Documents' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument();
    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"panel":"equipment"'));

    await userEvent.click(screen.getByRole('tab', { name: 'All' }));

    expect(await screen.findByRole('heading', { name: 'Documents' })).toBeInTheDocument();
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
});
