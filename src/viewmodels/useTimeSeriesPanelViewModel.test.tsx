import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, TEST_NOW, TEST_SETTINGS } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { TimeSeriesInfo } from '@/domain/models';

import { useTimeSeriesPanelViewModel } from './useTimeSeriesPanelViewModel';

function series(externalId: string, overrides: Partial<TimeSeriesInfo> = {}): TimeSeriesInfo {
  return { ref: ref(externalId), name: externalId, type: 'numeric', isStep: false, ...overrides };
}

describe(useTimeSeriesPanelViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is loading while the series list is fetched', () => {
    services.timeSeries.listForAsset.mockReturnValue(pending());

    const { result } = renderHook(() => useTimeSeriesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    expect(result.current.status).toBe('loading');
  });

  it('lists every series with unit and latest value, and charts numeric ones for the range', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(
      listing([series('flow', { unit: ref('m3h', 'units'), sourceUnit: 'm3/h' }), series('mode', { type: 'string' })])
    );
    services.labels.getUnitSymbols.mockResolvedValue(new Map([['units:m3h', 'm³/h']]));
    services.timeSeries.getLatest.mockResolvedValue(
      new Map([['test-instances:mode', { timestamp: 1, value: 'AUTO' }]])
    );
    services.timeSeries.getTrends.mockResolvedValue([
      {
        ref: ref('flow'),
        points: [{ timestamp: 1, average: 10, min: 8, max: 12 }],
        windowEnd: 99,
        endsAtLatestData: true,
      },
    ]);

    const { result } = renderHook(() => useTimeSeriesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services, initialState: JSON.stringify({ range: '30d' }) }),
    });

    await waitFor(() => expect(result.current.chartStatus).toBe('ready'));
    await waitFor(() => expect(result.current.rows[0].unit).toBe('m³/h'));
    expect(result.current.status).toBe('ready');
    expect(result.current.rows[1].latest).toEqual({ timestamp: 1, value: 'AUTO' });
    expect(services.timeSeries.getTrends).toHaveBeenCalledWith([ref('flow')], '30d', expect.any(Map));
    expect(result.current.charts).toHaveLength(1);
    expect(result.current.charts[0].summary).toMatchObject({ latest: 10, min: 8, max: 12, average: 10, pointCount: 1 });
    expect(result.current.charts[0].bucketLabel).toBe('6-hour');
    expect(result.current.charts[0].endsAt).toBe(99);
  });

  it('marks maintenance activities inside the chart window and flags stale series', async () => {
    const day = 24 * 60 * 60 * 1000;
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow'), series('temp')]));
    services.timeSeries.getLatest.mockResolvedValue(
      new Map([
        ['test-instances:flow', { timestamp: TEST_NOW - 60_000, value: 4 }],
        ['test-instances:temp', { timestamp: TEST_NOW - 3 * day, value: 20 }],
      ])
    );
    services.timeSeries.getTrends.mockResolvedValue([
      {
        ref: ref('flow'),
        points: [
          { timestamp: TEST_NOW - day, average: 1 },
          { timestamp: TEST_NOW, average: 2 },
        ],
        windowEnd: TEST_NOW,
        endsAtLatestData: false,
      },
    ]);
    services.activities.listForAsset.mockResolvedValue({
      isTruncated: false,
      items: [
        { ref: ref('recent'), name: 'REPLACE SENSOR', startTime: new Date(TEST_NOW - 2 * day).toISOString() },
        { ref: ref('old'), name: 'Old work', startTime: '2020-01-01T00:00:00Z' },
      ],
    });

    const { result } = renderHook(() => useTimeSeriesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.charts[0]?.markers).toHaveLength(1));
    expect(result.current.charts[0].markers[0]).toEqual({
      id: 'test-instances:recent',
      timestamp: TEST_NOW - 2 * day,
      label: 'Replace sensor',
    });
    expect(result.current.charts[0].windowMs).toBe(7 * day);
    expect(result.current.charts[0]).toMatchObject({ isStale: false, latest: { value: 4 } });
    expect(result.current.rows[1].isStale).toBe(true);
    expect(result.current.rows[0].sparkline).toHaveLength(2);
  });

  it('falls back to the source unit and caps the number of charts', async () => {
    const many = Array.from({ length: TEST_SETTINGS.maxCharts + 2 }, (_, index) =>
      series(`s${index}`, { sourceUnit: 'bar' })
    );
    services.timeSeries.listForAsset.mockResolvedValue(listing(many));

    const { result } = renderHook(() => useTimeSeriesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.chartStatus).toBe('ready'));
    expect(result.current.charts).toHaveLength(TEST_SETTINGS.maxCharts);
    expect(result.current.hiddenNumericCount).toBe(2);
    expect(result.current.rows[0].unit).toBe('bar');
  });

  it('refetches trends when the range changes', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));
    const { result } = renderHook(() => useTimeSeriesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });
    await waitFor(() => expect(result.current.chartStatus).toBe('ready'));

    act(() => result.current.setRange('90d'));

    await waitFor(() =>
      expect(services.timeSeries.getTrends).toHaveBeenLastCalledWith([ref('flow')], '90d', expect.any(Map))
    );
    expect(result.current.range).toBe('90d');
  });

  it('is empty when the asset has no time series', async () => {
    const { result } = renderHook(() => useTimeSeriesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('empty'));
    expect(result.current.chartStatus).toBe('idle');
  });

  it('reports a list error and retries', async () => {
    services.timeSeries.listForAsset.mockRejectedValueOnce(new Error('Forbidden')).mockResolvedValueOnce(listing([]));

    const { result } = renderHook(() => useTimeSeriesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Forbidden');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('keeps the list when only the trends fail, and retries the charts', async () => {
    services.timeSeries.listForAsset.mockResolvedValue(listing([series('flow')]));
    services.timeSeries.getTrends.mockRejectedValueOnce(new Error('Datapoints unavailable')).mockResolvedValueOnce([]);

    const { result } = renderHook(() => useTimeSeriesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.chartStatus).toBe('error'));
    expect(result.current.status).toBe('ready');
    expect(result.current.chartErrorMessage).toBe('Datapoints unavailable');

    act(() => result.current.retryCharts());

    await waitFor(() => expect(result.current.chartStatus).toBe('ready'));
  });
});
