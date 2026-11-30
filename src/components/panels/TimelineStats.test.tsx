import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TimelineStats } from './TimelineStats';

describe(TimelineStats.name, () => {
  it('shows the busiest year and the completed share', () => {
    render(
      <TimelineStats stats={{ total: 12, busiestYear: 2025, busiestCount: 7, perYear: 4, completedPercent: 66.6 }} />
    );

    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('2025 (7)')).toBeInTheDocument();
    expect(screen.getByText('67 %')).toBeInTheDocument();
  });

  it('shows a dash where there is nothing to report', () => {
    render(<TimelineStats stats={{ total: 0, busiestCount: 0, perYear: 0 }} />);

    expect(screen.getAllByText('—')).toHaveLength(2);
  });
});
