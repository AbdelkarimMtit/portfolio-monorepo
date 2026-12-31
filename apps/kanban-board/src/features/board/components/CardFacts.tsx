import type { ReactNode } from 'react';
import { useLocale, useMessages } from '@/shared/i18n';
import { formatDay } from '@/shared/lib/dates';
import { countDone, getCardKey, isOverdue, type Card, type Column } from '../model/board';
import { useBoardInfo } from './BoardInfo';
import { LabelMark } from './LabelMark';

interface CardProps {
  card: Card;
  column: Pick<Column, 'isDone'>;
}

export function DueDate({ card, column }: CardProps) {
  const messages = useMessages();
  const locale = useLocale();
  const { today } = useBoardInfo();
  if (card.dueDate === null) return null;
  const day = formatDay(card.dueDate, locale);
  return isOverdue(card, column, today) ? (
    <span className="text-alert group-focus:text-on-accent">{messages.overdue(day)}</span>
  ) : (
    <span>{messages.dueOn(day)}</span>
  );
}

export function PriorityMark({ priority }: Pick<Card, 'priority'>) {
  const messages = useMessages();
  const isImportant = priority === 'high' || priority === 'urgent';
  return (
    <span className={isImportant ? 'font-bold' : ''}>
      {priority === 'urgent' && <span aria-hidden="true">! </span>}
      {messages.priorities[priority]}
    </span>
  );
}

export function CardLabels({ card }: { card: Card }) {
  const { board } = useBoardInfo();
  return board.labels
    .filter((label) => card.labelIds.includes(label.id))
    .map((label) => <LabelMark key={label.id} label={label} />);
}

function hasFacts(card: Card): boolean {
  return (
    card.priority !== 'normal' ||
    card.dueDate !== null ||
    card.labelIds.length + card.checklist.length + card.comments.length > 0
  );
}

/** What a card shows on the board, also used for the copy that follows the pointer. */
export function CardFacts({ card, column }: CardProps): ReactNode {
  const messages = useMessages();
  const { board } = useBoardInfo();
  return (
    <>
      <span className="flex gap-3">
        <span className="min-w-0 flex-1 font-medium break-words">{card.title}</span>
        <span className="text-muted group-focus:text-on-accent">{getCardKey(board, card)}</span>
      </span>
      {hasFacts(card) && (
        <span className="flex flex-wrap gap-x-3">
          {card.priority !== 'normal' && <PriorityMark priority={card.priority} />}
          <DueDate card={card} column={column} />
          <CardLabels card={card} />
          {card.checklist.length > 0 && (
            <span>
              {messages.checklistProgress(countDone(card.checklist), card.checklist.length)}
            </span>
          )}
          {card.comments.length > 0 && <span>{messages.commentCount(card.comments.length)}</span>}
        </span>
      )}
    </>
  );
}
