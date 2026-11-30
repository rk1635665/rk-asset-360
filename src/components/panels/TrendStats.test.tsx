import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import type { TrendPoint } from '@/domain/models';
import { summarizeTrend } from '@/domain/trend';
import type { SeriesChart } from '@/viewmodels/useTimeSeriesPanelViewModel';

import { TrendStats } from './TrendStats';

describe(TrendStats.name, () => {
  it('shows the average, extremes, change, range and number of points', () => {
    render(
      <TrendStats
        chart={chart([
          { timestamp: 1, average: 10, min: 8, max: 12 },
          { timestamp: 2, average: 12 },
        ])}
      />
    );

    expect(screen.getByText('11 bar')).toBeInTheDocument();
    expect(screen.getByText('+2 bar (+20 %)')).toBeInTheDocument();
    expect(screen.getByText('8 bar – 12 bar')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('daily averages')).toBeInTheDocument();
  });

  it('shows no sign for an unchanged value and the change alone when the start was zero', () => {
    const { unmount } = render(
      <TrendStats
        chart={chart([
          { timestamp: 1, average: 5 },
          { timestamp: 2, average: 5 },
        ])}
      />
    );
    expect(screen.getByText('0 bar (0 %)')).toBeInTheDocument();
    unmount();

    render(
      <TrendStats
        chart={chart([
          { timestamp: 1, average: 0 },
          { timestamp: 2, average: 3 },
        ])}
      />
    );
    expect(screen.getByText('+3 bar')).toBeInTheDocument();
  });

  it('shows dashes when there is no change to report', () => {
    render(<TrendStats chart={chart([{ timestamp: 1 }])} />);

    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
  });
});

function chart(points: TrendPoint[]): SeriesChart {
  return {
    series: { ref: ref('p'), name: 'Pressure', type: 'numeric', isStep: false },
    unit: 'bar',
    points,
    summary: summarizeTrend(points),
    isStale: false,
    windowMs: 1,
    bucketLabel: 'daily',
    markers: [],
  };
}
