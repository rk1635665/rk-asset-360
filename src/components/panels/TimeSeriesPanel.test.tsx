import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostApi, TEST_SETTINGS } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { TimeSeriesInfo } from '@/domain/models';

import { TimeSeriesPanel } from './TimeSeriesPanel';

const PUMP = ref('pump');

function series(externalId: string, overrides: Partial<TimeSeriesInfo> = {}): TimeSeriesInfo {
  return { ref: ref(externalId), name: `Series ${externalId}`, type: 'numeric', isStep: false, ...overrides };
}

describe(TimeSeriesPanel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('shows chart summaries, latest values and the range control', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(
      listing([series('flow', { sourceUnit: 'm3/h', isStep: true }), series('mode', { type: 'string' })])
    );
    services.timeSeries.getTrends.mockResolvedValue([
      { ref: ref('flow'), points: [{ timestamp: 1, average: 10, min: 8, max: 12 }], windowEnd: 2, endsAtLatestData: false },
    ]);
    services.timeSeries.getLatest.mockResolvedValue(new Map([['test-instances:mode', { timestamp: 1, value: 'AUTO' }]]));
    const api = makeHostApi();
    render(<TimeSeriesPanel asset={PUMP} />, { wrapper: createWrapper({ services, api }) });

    expect(await screen.findByText(/^Latest 10 m3\/h/)).toBeInTheDocument();
    expect(screen.getByText('AUTO')).toBeInTheDocument();
    expect(screen.getByText('string')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: '30 d' }));

    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"range":"30d"'));
  });

  it('explains when the chart shows the period before the last data point', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));
    services.timeSeries.getTrends.mockResolvedValue([
      { ref: ref('flow'), points: [{ timestamp: 1, average: 10 }], windowEnd: Date.UTC(2026, 0, 15), endsAtLatestData: true },
    ]);

    render(<TimeSeriesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText(/^No recent data\. Showing the period up to the last data point/)).toBeInTheDocument();
  });

  it('says when a series has no data points', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));

    render(<TimeSeriesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('No data points for this series.')).toBeInTheDocument();
    expect(screen.getByText('No recent value')).toBeInTheDocument();
  });

  it('shows a loading placeholder for charts', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));
    services.timeSeries.getTrends.mockReturnValue(pending());

    render(<TimeSeriesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByRole('status', { name: 'Loading trends' })).toBeInTheDocument();
  });

  it('keeps the list when trends fail and lets the user retry', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));
    services.timeSeries.getTrends.mockRejectedValueOnce(new Error('Datapoints unavailable')).mockResolvedValueOnce([]);
    render(<TimeSeriesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText("Couldn't load trends: Datapoints unavailable")).toBeInTheDocument();
    expect(screen.getByText('Series flow')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('No data points for this series.')).toBeInTheDocument();
  });

  it('notes series beyond the chart limit and lists hitting the server limit', async () => {
    const many = Array.from({ length: TEST_SETTINGS.maxCharts + 1 }, (_, index) => series(`s${index}`));
    services.timeSeries.listForAsset.mockResolvedValue(listing(many, true));

    render(<TimeSeriesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText(/The other 1 are listed below/)).toBeInTheDocument();
    expect(screen.getByText(/^Showing the first 7 time series\. More may be linked/)).toBeInTheDocument();
  });
});
