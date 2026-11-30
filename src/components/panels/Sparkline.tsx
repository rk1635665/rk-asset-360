import { ChartContainer, chartSeriesColor } from '@cognite/aura/chart';
import type { ChartConfig } from '@cognite/aura/chart';
import { Line, LineChart, YAxis } from 'recharts';

import type { TrendPoint } from '@/domain/models';

const CONFIG: ChartConfig = { average: { label: 'Average', color: chartSeriesColor(1) } };

/** Tiny trend next to a value in a list; the row states the value itself in text. */
export function Sparkline({ points, label }: { points: TrendPoint[]; label: string }) {
  if (points.length < 2) return null;
  return (
    <div className="h-8 w-24 shrink-0">
      <ChartContainer config={CONFIG} aria-label={label} className="h-8 w-24">
        <LineChart data={points} margin={{ left: 0, right: 0, top: 2, bottom: 2 }}>
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Line
            dataKey="average"
            stroke="var(--color-average)"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}
