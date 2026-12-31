import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useLocale, useMessages } from '@/shared/i18n';
import { formatDay, formatMonth, formatWeekday } from '@/shared/lib/dates';
import { Button, IconButton } from '@/shared/ui';
import { isOverdue, type Card } from '../model/board';
import { getCalendarDays, shiftMonth } from '../model/calendar';
import type { CardRow } from '../model/cardList';
import type { Cursor } from '../useCursor';
import { useBoardInfo } from './BoardInfo';
import { CardButton } from './CardButton';
import { StatusRing } from './StatusRing';

interface CalendarViewProps {
  month: string;
  rows: CardRow[];
  cursor: Cursor;
  onMonthChange: (month: string) => void;
  onOpenCard: (card: Card) => void;
  onAddCard: (dueDate: string) => void;
}

export function CalendarView({
  month,
  rows,
  cursor,
  onMonthChange,
  onOpenCard,
  onAddCard,
}: CalendarViewProps) {
  const messages = useMessages();
  const locale = useLocale();
  const { today } = useBoardInfo();
  const days = getCalendarDays(month);
  const rowsByDay = Map.groupBy(rows, ({ card }) => card.dueDate);
  const undated = rowsByDay.get(null)?.length ?? 0;

  return (
    <section aria-label={formatMonth(month, locale)} className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-1 px-3 pb-3 sm:px-5">
        <h2 aria-live="polite" className="min-w-40 text-base">
          {formatMonth(month, locale)}
        </h2>
        <IconButton
          icon={ChevronLeft}
          label={messages.previousMonth}
          onClick={() => {
            onMonthChange(shiftMonth(month, -1));
          }}
        />
        <Button
          onClick={() => {
            onMonthChange(today.slice(0, 7));
          }}
        >
          {messages.today}
        </Button>
        <IconButton
          icon={ChevronRight}
          label={messages.nextMonth}
          onClick={() => {
            onMonthChange(shiftMonth(month, 1));
          }}
        />
        {undated > 0 && <p className="text-muted sm:ml-auto">{messages.withoutDate(undated)}</p>}
      </header>
      <ol className="mx-3 mb-4 grid flex-1 max-md:flex-initial auto-rows-[minmax(7rem,1fr)] overflow-y-auto rounded-2xl border border-rule bg-raised sm:mx-5 max-md:auto-rows-auto max-md:content-start md:grid-cols-7">
        {days.map((day) => {
          const dayRows = rowsByDay.get(day) ?? [];
          return (
            <li
              key={day}
              aria-current={day === today ? 'date' : undefined}
              // On a narrow screen the month becomes a list of the days that matter.
              className={`min-w-0 border-b border-rule p-1.5 md:border-r md:nth-[7n]:border-r-0 ${day.startsWith(month) ? '' : 'bg-ground'} ${dayRows.length === 0 && day !== today ? 'max-md:hidden' : ''}`}
            >
              <button
                type="button"
                onClick={() => {
                  onAddCard(day);
                }}
                className="group flex min-h-8 w-full items-center gap-1.5 rounded-lg px-1 text-left text-xs text-muted hover:bg-hover hover:text-ink"
              >
                <span
                  className={`rounded-md px-1.5 py-0.5 ${day === today ? 'bg-accent font-semibold text-on-accent' : ''}`}
                >
                  {formatWeekday(day, locale)} {Number(day.slice(-2))}
                </span>
                <span className="sr-only">, {messages.newCardOn(formatDay(day, locale))}</span>
                <Plus
                  aria-hidden="true"
                  className="ml-auto size-4 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                />
              </button>
              <ul className="mt-1 grid grid-cols-[minmax(0,1fr)] gap-1">
                {dayRows.map(({ card, column }) => (
                  <li key={card.id}>
                    <CardButton
                      cardId={card.id}
                      isCursor={card.id === cursor.cardId}
                      onFocus={() => {
                        cursor.set(card.id);
                      }}
                      onClick={() => {
                        onOpenCard(card);
                      }}
                      className="flex items-center gap-1.5 rounded-lg bg-tray px-2 py-1.5 font-medium hover:bg-hover"
                    >
                      <StatusRing columnId={column.id} />
                      <span
                        className={`truncate ${isOverdue(card, column, today) ? 'text-alert' : ''} ${column.isDone ? 'text-muted' : ''}`}
                      >
                        {card.title}
                      </span>
                    </CardButton>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
