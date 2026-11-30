import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostActions, TEST_NOW } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { AssetDetails } from '@/domain/models';

import { AssetHeader } from './AssetHeader';

const PUMP = ref('pump');
const DETAILS: AssetDetails = {
  ref: PUMP,
  name: '23-TT-92532',
  description: 'VRD - PH 1STSTGCOMP SUCTION',
  tags: ['critical'],
  aliases: ['TT-92532'],
  path: [],
  sourceId: '346602',
  assetClass: ref('class'),
  sourceUpdatedTime: '2026-09-01T00:00:00Z',
};

describe(AssetHeader.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('shows a loading placeholder', () => {
    services.assets.retrieve.mockReturnValue(pending());

    render(<AssetHeader asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(screen.getByRole('status', { name: 'Loading asset' })).toBeInTheDocument();
  });

  it('shows the asset name as the page heading with its description, badges and identifiers', async () => {
    services.assets.retrieve.mockResolvedValue(DETAILS);
    services.labels.getNames.mockResolvedValue(new Map([['test-instances:class', 'Transmitter']]));

    render(<AssetHeader asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByRole('heading', { level: 1, name: '23-TT-92532' })).toBeInTheDocument();
    expect(screen.getByText('VRD - PH 1STSTGCOMP SUCTION')).toBeInTheDocument();
    expect(await screen.findByText('Transmitter')).toBeInTheDocument();
    expect(screen.getByText('TT-92532')).toBeInTheDocument();
    expect(screen.getByText('critical')).toBeInTheDocument();
    expect(screen.getByText('346602')).toBeInTheDocument();
    expect(screen.getByText('Updated in source')).toBeInTheDocument();
    // Fields without a value are left out instead of showing a dash.
    expect(screen.queryByText('Source system')).not.toBeInTheDocument();
  });

  it('flags stale sensor data', async () => {
    services.assets.retrieve.mockResolvedValue(DETAILS);
    services.timeSeries.listForAsset.mockResolvedValue(listing([{ ref: ref('t'), name: 'T', type: 'numeric', isStep: false }]));
    services.timeSeries.getLatest.mockResolvedValue(
      new Map([['test-instances:t', { timestamp: TEST_NOW - 5 * 24 * 60 * 60 * 1000, value: 1 }]])
    );

    render(<AssetHeader asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText(/^Data stale since /)).toBeInTheDocument();
  });

  it('marks live sensor data and says when a series has never reported', async () => {
    services.assets.retrieve.mockResolvedValue(DETAILS);
    services.timeSeries.listForAsset.mockResolvedValue(listing([{ ref: ref('t'), name: 'T', type: 'numeric', isStep: false }]));
    services.timeSeries.getLatest.mockResolvedValue(new Map([['test-instances:t', { timestamp: TEST_NOW, value: 1 }]]));

    render(<AssetHeader asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('Live data')).toBeInTheDocument();
  });

  it('says when the series exist but have no data', async () => {
    services.assets.retrieve.mockResolvedValue(DETAILS);
    services.timeSeries.listForAsset.mockResolvedValue(listing([{ ref: ref('t'), name: 'T', type: 'numeric', isStep: false }]));

    render(<AssetHeader asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('No sensor data')).toBeInTheDocument();
  });

  it('asks Atlas for a briefing', async () => {
    services.assets.retrieve.mockResolvedValue(DETAILS);
    const hostActions = makeHostActions();
    render(<AssetHeader asset={PUMP} />, { wrapper: createWrapper({ services, hostActions }) });

    await userEvent.click(await screen.findByRole('button', { name: 'Brief me with Atlas' }));

    expect(hostActions.askAtlas).toHaveBeenCalledWith(expect.stringContaining('23-TT-92532'));
  });

  it('says when Atlas could not be opened', async () => {
    services.assets.retrieve.mockResolvedValue(DETAILS);
    const hostActions = makeHostActions();
    vi.mocked(hostActions.askAtlas).mockRejectedValue(new Error('No sidebar'));
    render(<AssetHeader asset={PUMP} />, { wrapper: createWrapper({ services, hostActions }) });

    await userEvent.click(await screen.findByRole('button', { name: 'Brief me with Atlas' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't open Atlas: No sidebar");
  });

  it('explains a missing asset', async () => {
    render(<AssetHeader asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByRole('heading', { level: 1, name: 'Asset not found' })).toBeInTheDocument();
  });

  it('shows an error with a retry', async () => {
    services.assets.retrieve.mockRejectedValueOnce(new Error('Forbidden')).mockResolvedValueOnce(DETAILS);
    render(<AssetHeader asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('Forbidden')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { level: 1, name: '23-TT-92532' })).toBeInTheDocument();
  });
});
