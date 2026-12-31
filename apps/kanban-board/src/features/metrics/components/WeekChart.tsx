import { useLocale, useMessages } from '@/shared/i18n';
import { formatNumericDay, formatShortDay } from '@/shared/lib/dates';
import type { Flow } from '../model/flow';
import { DataTable } from './DataTable';

/** Finished cards for each week. Every bar has its number, so there is no axis to read. */
export function WeekChart({ weeks }: Pick<Flow, 'weeks'>) {
  const { metrics } = useMessages();
  const locale = useLocale();
  const most = Math.max(...weeks.map(({ count }) => count), 1);
  return (
    <>
      <div aria-hidden="true" className="flex h-48 items-stretch gap-1.5 sm:gap-3">
        {weeks.map(({ start, count }) => (
          <div key={start} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <div className="flex w-full min-h-0 flex-1 flex-col items-center justify-end border-b border-edge">
              <span className="font-semibold">{count}</span>
              <div
                className="w-full max-w-6 rounded-t bg-accent"
                // The number above the bar needs some of the height.
                style={{ height: `${(count / most) * 85}%` }}
              />
            </div>
            <span className="text-xs whitespace-nowrap text-muted">
              {formatNumericDay(start, locale)}
            </span>
          </div>
        ))}
      </div>
      <DataTable
        headings={[metrics.weekOf, metrics.finishedCards]}
        rows={weeks.map(({ start, count }) => ({
          id: start,
          cells: [formatShortDay(start, locale), String(count)],
        }))}
      />
    </>
  );
}
