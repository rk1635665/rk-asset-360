import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostApi, stateWithAsset, TEST_NOW } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { KpiStrip } from './KpiStrip';

const PUMP = ref('pump');

describe(KpiStrip.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('shows placeholders while loading', () => {
    services.timeSeries.listForAsset.mockReturnValue(pending());

    render(<KpiStrip asset={PUMP} />, { wrapper: createWrapper({ services }) });

    const series = tileFor('Time series');
    expect(series).toHaveAttribute('aria-busy', 'true');
  });

  it('shows every key figure and warns about stale data', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([{ ref: ref('t'), name: 'T', type: 'numeric', isStep: false }]));
    services.timeSeries.getLatest.mockResolvedValue(
      new Map([['test-instances:t', { timestamp: TEST_NOW - 2 * 24 * 60 * 60 * 1000, value: 1 }]])
    );
    services.activities.countForAsset.mockResolvedValue(18);

    render(<KpiStrip asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await within(tileFor('Activities')).findByText('18')).toBeInTheDocument();
    expect(await within(tileFor('Last data point')).findByText('2 days ago')).toBeInTheDocument();
    expect(within(tileFor('Time series')).getByText('1 numeric')).toBeInTheDocument();
    expect(within(tileFor('Documents')).getByText('0')).toBeInTheDocument();
  });

  it('opens the matching detail dialog from a tile', async () => {
    const api = makeHostApi();
    render(<KpiStrip asset={PUMP} />, { wrapper: createWrapper({ services, api, initialState: stateWithAsset('pump') }) });

    await userEvent.click(await screen.findByRole('button', { name: /Last maintenance/ }));

    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"dialog":"activities"'));
  });

  it('marks a figure that could not be loaded', async () => {
    services.equipment.listForAsset.mockRejectedValue(new Error('Forbidden'));

    render(<KpiStrip asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await within(tileFor('Equipment')).findByText('Unavailable')).toBeInTheDocument();
  });
});

function tileFor(label: string): HTMLElement {
  const tile = screen.getByText(label).closest('li');
  if (!tile) throw new Error(`No tile for ${label}`);
  return tile;
}
