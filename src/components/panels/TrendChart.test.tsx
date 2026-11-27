import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import type { SeriesChart } from '@/viewmodels/useTimeSeriesPanelViewModel';

import { TrendChart } from './TrendChart';

function chart(overrides: Partial<SeriesChart> = {}): SeriesChart {
  return {
    series: { ref: ref('flow'), name: 'Flow', type: 'numeric', isStep: false },
    unit: 'm3/h',
    points: [
      { timestamp: 1, average: 10, min: 8, max: 12 },
      { timestamp: 2, average: 11, min: 9, max: 13 },
    ],
    summary: { latest: 11, min: 8, max: 13 },
    ...overrides,
  };
}

describe(TrendChart.name, () => {
  it('captions the chart with the series name and a text summary', () => {
    render(<TrendChart chart={chart()} />);

    expect(screen.getByText('Flow')).toBeInTheDocument();
    expect(screen.getByText('Latest 11 m3/h · min 8 m3/h · max 13 m3/h')).toBeInTheDocument();
    expect(screen.getByLabelText('Flow trend. Latest 11 m3/h · min 8 m3/h · max 13 m3/h')).toBeInTheDocument();
  });

  it('adds a note and includes it in the label when the window ends at the last data point', () => {
    render(<TrendChart chart={chart({ endsAt: Date.UTC(2026, 0, 15), series: { ...chart().series, isStep: true } })} />);

    expect(screen.getByText(/^No recent data\. Showing the period up to the last data point/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Flow trend\. .* No recent data\./)).toBeInTheDocument();
  });

  it('shows only the caption when there are no points', () => {
    render(<TrendChart chart={chart({ points: [], summary: {}, unit: undefined, endsAt: 5 })} />);

    expect(screen.getByText('No data points for this series.')).toBeInTheDocument();
    expect(screen.queryByText(/No recent data/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/trend\./)).not.toBeInTheDocument();
  });
});
