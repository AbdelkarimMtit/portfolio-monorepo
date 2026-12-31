import { Hourglass } from 'lucide-react';
import { StatusRing } from '@/features/board';
import { useLocale, useMessages } from '@/shared/i18n';
import { formatDuration } from '@/shared/lib/dates';
import type { Flow } from '../model/flow';

/** The typical stay in each column. The slowest one has a colour and a word of its own. */
export function ColumnChart({ columns, bottleneckId }: Pick<Flow, 'columns' | 'bottleneckId'>) {
  const { metrics } = useMessages();
  const locale = useLocale();
  const longest = Math.max(...columns.map(({ days }) => days ?? 0), Number.EPSILON);
  return (
    <ul className="grid gap-4">
      {columns.map(({ id, title, days, current }) => (
        <li key={id} className="grid gap-1.5">
          <div className="flex flex-wrap items-center gap-x-2">
            <StatusRing columnId={id} />
            <span className="font-medium">{title}</span>
            {id === bottleneckId && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-active">
                <Hourglass aria-hidden="true" className="size-3.5" />
                {metrics.slowest}
              </span>
            )}
            <span className="ml-auto">
              {days === null ? metrics.none : formatDuration(days, locale)}
            </span>
          </div>
          <div
            aria-hidden="true"
            className={`h-3 min-w-1 rounded-r ${id === bottleneckId ? 'bg-active' : 'bg-accent'}`}
            style={{ width: `${((days ?? 0) / longest) * 100}%` }}
          />
          <span className="text-xs text-muted">{metrics.cardsNow(current)}</span>
        </li>
      ))}
    </ul>
  );
}
