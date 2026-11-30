import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { summarizeTrend } from '@/domain/trend';
import type { SeriesChart } from '@/viewmodels/useTimeSeriesPanelViewModel';

import { TrendChart } from './TrendChart';
import { trendSummary } from './trendSummary';

const DAY_MS = 24 * 60 * 60 * 1000;
const LATEST_AT = Date.UTC(2026, 2, 14, 13);

describe(TrendChart.name, () => {
  it('shows the raw latest reading, the period statistics and a matching chart label', () => {
    render(<TrendChart chart={chart()} />);

    expect(screen.getByText('Flow')).toBeInTheDocument();
    expect(screen.getByText('12.7 m3/h')).toBeInTheDocument();
    expect(screen.getByText(/^Latest reading ·/)).toBeInTheDocument();
    const stats = screen.getByLabelText('Statistics for the period shown');
    expect(within(stats).getByText('10.5 m3/h')).toBeInTheDocument();
    expect(within(stats).getByText('8 m3/h – 13 m3/h')).toBeInTheDocument();
    expect(within(stats).getByText('+1 m3/h (+10 %)')).toBeInTheDocument();
    expect(within(stats).getByText('2-hour averages')).toBeInTheDocument();
    expect(
      screen.getByLabelText(
        /^Flow trend\. Latest reading 12\.7 m3\/h at .*Range in view 8 m3\/h to 13 m3\/h\. Average 10\.5 m3\/h\./
      )
    ).toBeInTheDocument();
  });

  it('flags stale data with a warning badge', () => {
    render(<TrendChart chart={chart({ isStale: true })} />);

    expect(screen.getByText(/^No data since /)).toBeInTheDocument();
    expect(screen.queryByText('Live')).not.toBeInTheDocument();
  });

  it('marks fresh data as live', () => {
    render(<TrendChart chart={chart()} />);

    expect(screen.getByText('Live')).toBeInTheDocument();
  });

  it('lists maintenance in the legend, under the chart and in the summary', () => {
    render(
      <TrendChart
        chart={chart({ markers: [{ id: 'm1', timestamp: Date.UTC(2026, 2, 10), label: 'Replace sensor' }] })}
      />
    );

    expect(screen.getByText('Maintenance (1)')).toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: 'Maintenance in this period' })).getByText(/Replace sensor/)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/1 maintenance activity in this period\./)).toBeInTheDocument();
  });

  it('keeps two activities with the same name and start as separate markers', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const twins = [
      { id: 'order', timestamp: Date.UTC(2026, 2, 10), label: 'Annual sampling assessment' },
      { id: 'operation', timestamp: Date.UTC(2026, 2, 10), label: 'Annual sampling assessment' },
    ];

    render(<TrendChart chart={chart({ markers: twins })} />);

    expect(
      within(screen.getByRole('list', { name: 'Maintenance in this period' })).getAllByRole('listitem')
    ).toHaveLength(2);
    expect(consoleError).not.toHaveBeenCalledWith(
      expect.stringContaining('same key'),
      expect.anything(),
      expect.anything()
    );
    consoleError.mockRestore();
  });

  it('shows a falling change with a minus sign', () => {
    const points = [
      { timestamp: 1, average: 10 },
      { timestamp: 2, average: 5 },
    ];
    render(<TrendChart chart={chart({ points, summary: summarizeTrend(points) })} />);

    expect(screen.getByText('−5 m3/h (-50 %)')).toBeInTheDocument();
  });

  it('adds a note and includes it in the label when the window ends at the last data point', () => {
    render(
      <TrendChart chart={chart({ endsAt: Date.UTC(2026, 0, 15), series: { ...chart().series, isStep: true } })} />
    );

    expect(
      screen.getByText(/^No data in the selected period\. Showing the period up to the last data point/)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^Flow trend\. .* No data in the selected period\./)).toBeInTheDocument();
  });

  it('shows only the caption when there are no points or latest value', () => {
    render(
      <TrendChart
        chart={chart({
          points: [],
          summary: summarizeTrend([]),
          unit: undefined,
          latest: undefined,
          isStale: true,
          endsAt: 5,
        })}
      />
    );

    expect(screen.getByText('No data points in this period.')).toBeInTheDocument();
    expect(screen.getByText('No recent data')).toBeInTheDocument();
    expect(screen.getByText('No latest reading')).toBeInTheDocument();
    expect(screen.queryByText(/No data in the selected period/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/trend\./)).not.toBeInTheDocument();
  });
});

describe(trendSummary.name, () => {
  it('omits the latest reading when there is none', () => {
    expect(trendSummary(chart({ latest: undefined }))).toBe('Range in view 8 m3/h to 13 m3/h. Average 10.5 m3/h.');
  });

  it('counts several maintenance activities', () => {
    const summary = trendSummary(
      chart({
        markers: [
          { id: 'a', timestamp: 1, label: 'a' },
          { id: 'b', timestamp: 2, label: 'b' },
        ],
      })
    );
    expect(summary).toMatch(/2 maintenance activities in this period\.$/);
  });
});

function chart(overrides: Partial<SeriesChart> = {}): SeriesChart {
  const points = [
    { timestamp: 1, average: 10, min: 8, max: 12 },
    { timestamp: 2, average: 11, min: 9, max: 13 },
  ];
  return {
    series: { ref: ref('flow'), name: 'Flow', type: 'numeric', isStep: false },
    unit: 'm3/h',
    points,
    summary: summarizeTrend(points),
    latest: { timestamp: LATEST_AT, value: 12.7 },
    isStale: false,
    windowMs: 7 * DAY_MS,
    bucketLabel: '2-hour',
    markers: [],
    ...overrides,
  };
}
