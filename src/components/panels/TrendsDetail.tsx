import { refKey } from '@/domain/instance';
import { cn } from '@/lib/utils';
import type { TimeSeriesPanelViewModel } from '@/viewmodels/useTimeSeriesPanelViewModel';

import { LimitNote } from '../LimitNote';
import { enterMotion } from '../motion';

import { SeriesList } from './SeriesList';
import { TrendChart } from './TrendChart';
import { ChartsState } from './TrendViews';

/** Dialog view: every charted series and the full list. */
export function TrendsDetail({ vm }: { vm: TimeSeriesPanelViewModel }) {
  const chartGrid = cn('grid gap-6', vm.charts.length > 1 && 'lg:grid-cols-2');
  return (
    <div className="space-y-6">
      {vm.charts.length > 0 ? (
        <ChartsState vm={vm}>
          {/* Keyed by range so the charts fade in again when the range changes. */}
          <div key={vm.range} className={chartGrid}>
            {vm.charts.map((chart, index) => (
              <div key={refKey(chart.series.ref)} className={enterMotion(index)}>
                <TrendChart chart={chart} />
              </div>
            ))}
          </div>
        </ChartsState>
      ) : null}
      {vm.hiddenNumericCount > 0 ? (
        <p className="text-sm text-muted-foreground">
          Showing trends for the first {vm.charts.length} numeric series. The other {vm.hiddenNumericCount} are listed
          below with their latest value.
        </p>
      ) : null}
      {vm.isTruncated ? <LimitNote shown={vm.rows.length} noun="time series" /> : null}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">All series ({vm.rows.length})</h3>
        <SeriesList rows={vm.rows} label="Time series" />
      </div>
    </div>
  );
}
