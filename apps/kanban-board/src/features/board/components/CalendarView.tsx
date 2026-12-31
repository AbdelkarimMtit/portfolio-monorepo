import { useLocale, useMessages } from '@/shared/i18n';
import { formatDay, formatMonth, formatWeekday } from '@/shared/lib/dates';
import { isOverdue, type Card } from '../model/board';
import { getCalendarDays, shiftMonth } from '../model/calendar';
import type { CardRow } from '../model/cardList';
import type { Cursor } from '../useCursor';
import { useBoardInfo } from './BoardInfo';
import { CardButton } from './CardButton';

interface CalendarViewProps {
  month: string;
  rows: CardRow[];
  cursor: Cursor;
  onMonthChange: (month: string) => void;
  onOpenCard: (card: Card) => void;
  onAddCard: (dueDate: string) => void;
}

const STEP_BUTTON = 'min-h-10 px-3 hover:bg-ink hover:text-ground';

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
      <header className="flex flex-wrap items-center border-b border-rule">
        <h2 aria-live="polite" className="min-w-44 px-3">
          {formatMonth(month, locale)}
        </h2>
        <button
          type="button"
          aria-label={messages.previousMonth}
          onClick={() => {
            onMonthChange(shiftMonth(month, -1));
          }}
          className={STEP_BUTTON}
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onMonthChange(today.slice(0, 7));
          }}
          className={STEP_BUTTON}
        >
          {messages.today}
        </button>
        <button
          type="button"
          aria-label={messages.nextMonth}
          onClick={() => {
            onMonthChange(shiftMonth(month, 1));
          }}
          className={STEP_BUTTON}
        >
          <span aria-hidden="true">→</span>
        </button>
        {undated > 0 && <p className="ml-auto px-3 text-muted">{messages.withoutDate(undated)}</p>}
      </header>
      <ol className="grid flex-1 auto-rows-[minmax(6rem,1fr)] overflow-y-auto max-md:auto-rows-auto max-md:content-start md:grid-cols-7">
        {days.map((day) => {
          const dayRows = rowsByDay.get(day) ?? [];
          return (
            <li
              key={day}
              aria-current={day === today ? 'date' : undefined}
              // On a narrow screen the month becomes a list of the days that matter.
              className={`min-w-0 border-b border-rule md:border-r md:nth-[7n]:border-r-0 ${dayRows.length === 0 && day !== today ? 'max-md:hidden' : ''}`}
            >
              <button
                type="button"
                onClick={() => {
                  onAddCard(day);
                }}
                className={`min-h-8 w-full px-2 text-left hover:bg-ink hover:text-ground ${day === today ? 'font-bold underline' : ''} ${day.startsWith(month) ? '' : 'text-muted'}`}
              >
                {formatWeekday(day, locale)} {Number(day.slice(-2))}
                <span className="sr-only">, {messages.newCardOn(formatDay(day, locale))}</span>
              </button>
              <ul>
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
                      className="truncate px-2 py-1"
                    >
                      <span
                        className={`${column.isDone ? 'line-through' : ''} ${isOverdue(card, column, today) ? 'text-alert group-focus:text-on-accent' : ''}`}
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
