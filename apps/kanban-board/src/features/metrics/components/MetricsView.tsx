import type { Card, Cursor } from '@/features/board';
import { useLocale, useMessages } from '@/shared/i18n';
import { formatDuration } from '@/shared/lib/dates';
import type { Flow } from '../model/flow';
import { ColumnChart } from './ColumnChart';
import { CycleChart } from './CycleChart';
import { Panel } from './Panel';
import { WaitingList } from './WaitingList';
import { WeekChart } from './WeekChart';

interface MetricsViewProps {
  flow: Flow;
  cursor: Cursor;
  onOpenCard: (card: Card) => void;
}

/** How fast work moves and where it gets stuck. */
export function MetricsView({ flow, cursor, onOpenCard }: MetricsViewProps) {
  const { metrics } = useMessages();
  const locale = useLocale();
  const time = (days: number | null) =>
    days === null ? metrics.none : formatDuration(days, locale);
  const measured = flow.finished.flatMap(({ card, at, cycleDays }) =>
    cycleDays === null ? [] : [{ id: card.id, title: card.title, at, days: cycleDays }],
  );

  return (
    <div className="grid content-start gap-3 overflow-y-auto px-3 pb-4 sm:px-5 lg:grid-cols-2">
      <dl className="grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-4">
        <Figure
          name={metrics.cycleTime}
          value={time(flow.cycleDays)}
          hint={metrics.cycleTimeHint}
        />
        <Figure name={metrics.leadTime} value={time(flow.leadDays)} hint={metrics.leadTimeHint} />
        <Figure
          name={metrics.finishedLately}
          value={String(flow.doneLately)}
          hint={metrics.finishedBefore(flow.doneBefore)}
        />
        <Figure
          name={metrics.inProgress}
          value={String(flow.inProgress)}
          hint={metrics.inProgressHint}
        />
      </dl>
      <Panel title={metrics.perWeek}>
        {flow.finished.length === 0 ? (
          <p className="text-muted">{metrics.nothingFinished}</p>
        ) : (
          <WeekChart weeks={flow.weeks} />
        )}
      </Panel>
      <Panel
        title={metrics.scatter}
        {...(flow.cycleDays !== null && { hint: metrics.scatterHint(time(flow.cycleDays)) })}
      >
        {flow.cycleDays === null ? (
          <p className="text-muted">{metrics.nothingFinished}</p>
        ) : (
          <CycleChart cards={measured} weeks={flow.weeks} typical={flow.cycleDays} />
        )}
      </Panel>
      <Panel title={metrics.bottlenecks} hint={metrics.bottlenecksHint}>
        <ColumnChart columns={flow.columns} bottleneckId={flow.bottleneckId} />
      </Panel>
      <Panel title={metrics.waiting} hint={metrics.waitingHint}>
        <WaitingList cards={flow.waiting} cursor={cursor} onOpenCard={onOpenCard} />
      </Panel>
    </div>
  );
}

function Figure({ name, value, hint }: { name: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-rule bg-raised p-4 shadow-card">
      <dt className="font-medium text-muted">{name}</dt>
      <dd className="text-2xl font-semibold">{value}</dd>
      <dd className="text-xs text-muted">{hint}</dd>
    </div>
  );
}
