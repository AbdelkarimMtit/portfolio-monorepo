import { useLocale, useMessages } from '@/shared/i18n';
import { DAY_IN_MS, formatDuration, formatShortDay, toIsoDate } from '@/shared/lib/dates';
import type { Flow } from '../model/flow';
import { getTicks } from '../model/scale';
import { DataTable } from './DataTable';

interface CycleChartProps extends Pick<Flow, 'weeks'> {
  cards: { id: string; title: string; at: string; days: number }[];
  typical: number;
}

const percent = (value: number) => `${value * 100}%`;

/** One dot for each finished card: when it was finished and how long the work took. */
export function CycleChart({ cards, weeks, typical }: CycleChartProps) {
  const { metrics } = useMessages();
  const locale = useLocale();
  const ticks = getTicks(Math.max(...cards.map(({ days }) => days)));
  const top = ticks.at(-1) ?? 1;
  const first = new Date(`${weeks[0]?.start ?? ''}T00:00:00`).getTime();
  const span = weeks.length * 7 * DAY_IN_MS;
  const dayOf = (at: string) => formatShortDay(toIsoDate(new Date(at)), locale);

  return (
    <>
      <div
        aria-hidden="true"
        className="grid h-48 grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-x-2 text-xs text-muted"
      >
        <div className="relative w-5">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2"
              style={{ bottom: percent(tick / top) }}
            >
              {tick}
            </span>
          ))}
        </div>
        <div className="relative">
          {ticks.map((tick) => (
            <div
              key={tick}
              className={`absolute inset-x-0 border-t ${tick === 0 ? 'border-edge' : 'border-rule'}`}
              style={{ bottom: percent(tick / top) }}
            />
          ))}
          <div
            className="absolute inset-x-0 border-t-2 border-dashed border-active"
            style={{ bottom: percent(typical / top) }}
          />
          {cards.map(({ id, title, at, days }) => {
            const x = (new Date(at).getTime() - first) / span;
            return (
              <div
                key={id}
                data-testid="cycle-dot"
                className="group absolute -mb-3 -ml-3 grid size-6 place-items-center hover:z-10"
                style={{ left: percent(x), bottom: percent(days / top) }}
              >
                <span className="size-2.5 rounded-full bg-accent ring-2 ring-raised group-hover:scale-125" />
                <span
                  className={`pointer-events-none absolute bottom-full hidden w-max max-w-44 rounded-lg bg-ink px-2.5 py-1.5 text-ground shadow-lift group-hover:block ${x > 0.5 ? 'right-0' : 'left-0'}`}
                >
                  <span className="block font-semibold">{title}</span>
                  {dayOf(at)}, {formatDuration(days, locale)}
                </span>
              </div>
            );
          })}
        </div>
        <span />
        <div className="flex justify-between pt-1.5">
          {weeks
            .filter((_, index) => index % 2 === 0)
            .map(({ start }) => (
              <span key={start} className="w-1/4">
                {formatShortDay(start, locale)}
              </span>
            ))}
        </div>
      </div>
      <DataTable
        headings={[metrics.scatter, metrics.finishedOn, metrics.took]}
        rows={cards.map(({ id, title, at, days }) => ({
          id,
          cells: [title, dayOf(at), formatDuration(days, locale)],
        }))}
      />
    </>
  );
}
