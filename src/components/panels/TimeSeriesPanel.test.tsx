import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, makeHostApi, stateWithAsset, TEST_NOW, TEST_SETTINGS } from '@/__mocks__/providers';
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
      {
        ref: ref('flow'),
        points: [{ timestamp: 1, average: 10, min: 8, max: 12 }],
        windowEnd: 2,
        endsAtLatestData: false,
      },
    ]);
    services.timeSeries.getLatest.mockResolvedValue(
      new Map([
        ['test-instances:mode', { timestamp: 1, value: 'AUTO' }],
        // TEST_NOW minus one hour: fresh.
        ['test-instances:flow', { timestamp: TEST_NOW - 60 * 60 * 1000, value: 12.7 }],
      ])
    );
    const api = makeHostApi();
    render(<TimeSeriesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services, api }) });

    expect(await screen.findByText('8 m3/h – 12 m3/h')).toBeInTheDocument();
    // The chart caption and the list row show the same raw latest value.
    expect(screen.getAllByText('12.7 m3/h')).toHaveLength(2);
    expect(screen.getByText('Live')).toBeInTheDocument();
    expect(screen.getByText('AUTO')).toBeInTheDocument();
    expect(screen.getByText('string')).toBeInTheDocument();
    // The string series' value is from 1970, so it's flagged as stale.
    expect(screen.getByText('Stale')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: '30 d' }));

    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"range":"30d"'));
  });

  it('explains when the chart shows the period before the last data point', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));
    services.timeSeries.getTrends.mockResolvedValue([
      {
        ref: ref('flow'),
        points: [{ timestamp: 1, average: 10 }],
        windowEnd: Date.UTC(2026, 0, 15),
        endsAtLatestData: true,
      },
    ]);

    render(<TimeSeriesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

    expect(
      await screen.findByText(/^No data in the selected period\. Showing the period up to the last data point/)
    ).toBeInTheDocument();
  });

  it('says when a series has no data points', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));

    render(<TimeSeriesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('No data points in this period.')).toBeInTheDocument();
    expect(screen.getByText('No recent value')).toBeInTheDocument();
  });

  it('shows a loading placeholder for charts', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));
    services.timeSeries.getTrends.mockReturnValue(pending());

    render(<TimeSeriesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByRole('status', { name: 'Loading trends' })).toBeInTheDocument();
  });

  it('keeps the list when trends fail and lets the user retry', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));
    services.timeSeries.getTrends.mockRejectedValueOnce(new Error('Datapoints unavailable')).mockResolvedValueOnce([]);
    render(<TimeSeriesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText("Couldn't load trends: Datapoints unavailable")).toBeInTheDocument();
    expect(screen.getByText('Series flow')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('No data points in this period.')).toBeInTheDocument();
  });

  it('notes series beyond the chart limit and lists hitting the server limit', async () => {
    const many = Array.from({ length: TEST_SETTINGS.maxCharts + 1 }, (_, index) => series(`s${index}`));
    services.timeSeries.listForAsset.mockResolvedValue(listing(many, true));

    render(<TimeSeriesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText(/The other 1 are listed below/)).toBeInTheDocument();
    expect(screen.getByText(/^Showing the first 7 time series\. More may be linked/)).toBeInTheDocument();
  });

  it('shows the primary trend and a few other series on the overview card, and opens all trends', async () => {
    const many = [series('flow', { sourceUnit: 'm3/h' }), series('a'), series('b'), series('c'), series('d')];
    services.timeSeries.listForAsset.mockResolvedValue(listing(many));
    services.timeSeries.getTrends.mockResolvedValue([
      {
        ref: ref('flow'),
        points: [{ timestamp: 1, average: 10, min: 8, max: 12 }],
        windowEnd: 2,
        endsAtLatestData: false,
      },
    ]);
    const api = makeHostApi();
    render(<TimeSeriesPanel asset={PUMP} />, {
      wrapper: createWrapper({ services, api, initialState: stateWithAsset('pump') }),
    });

    expect(await screen.findByText('8 m3/h – 12 m3/h')).toBeInTheDocument();
    const others = screen.getByRole('list', { name: 'Other time series' });
    expect(others).toHaveTextContent('Series a');
    expect(others).not.toHaveTextContent('Series d');
    expect(screen.getByText('1 more series in the full view.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Sensor trends' }));

    expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(expect.stringContaining('"dialog":"trends"'));
  });
});
