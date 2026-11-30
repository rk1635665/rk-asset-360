import { refKey } from '@/domain/instance';
import type { TimeSeriesPanelViewModel } from '@/viewmodels/useTimeSeriesPanelViewModel';

import { enterMotion } from '../motion';

import { CARD_SERIES_COUNT } from './limits';
import { SeriesList } from './SeriesList';
import { TrendChart } from './TrendChart';
import { ChartsState } from './TrendViews';

/** Overview card: the primary trend and the next few series, sized to fit without scrolling. */
export function TrendsSummary({ vm }: { vm: TimeSeriesPanelViewModel }) {
  const [primary] = vm.charts;
  const primaryKey = primary ? refKey(primary.series.ref) : undefined;
  const others = vm.rows.filter((row) => refKey(row.series.ref) !== primaryKey);
  const hidden = others.length - CARD_SERIES_COUNT;
  return (
    <div className="space-y-4">
      {primary ? (
        <ChartsState vm={vm}>
          <div key={vm.range} className={enterMotion(0)}>
            <TrendChart chart={primary} compact />
          </div>
        </ChartsState>
      ) : null}
      {others.length > 0 ? <SeriesList rows={others.slice(0, CARD_SERIES_COUNT)} label="Other time series" /> : null}
      {hidden > 0 ? <p className="text-sm text-muted-foreground">{hidden} more series in the full view.</p> : null}
    </div>
  );
}
