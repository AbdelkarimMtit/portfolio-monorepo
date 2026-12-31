import {
  CalendarClock,
  CalendarDays,
  CircleAlert,
  ListChecks,
  MessageSquare,
  ChevronsUp,
  ChevronDown,
  Equal,
  type LucideIcon,
} from 'lucide-react';
import { useLocale, useMessages } from '@/shared/i18n';
import { formatDay, formatShortDay } from '@/shared/lib/dates';
import {
  countDone,
  getCardKey,
  isOverdue,
  type Card,
  type Column,
  type Priority,
} from '../model/board';
import { useBoardInfo } from './BoardInfo';
import { BlockedMark } from './BlockedMark';
import { PersonMark } from './PersonMark';
import { LabelMark } from './LabelMark';

interface CardProps {
  card: Card;
  column: Pick<Column, 'isDone'>;
}

interface FactProps {
  icon: LucideIcon;
  /** The short form for the eye. */
  children?: string | undefined;
  /** The full form for screen readers and the tooltip. */
  label: string;
  className?: string;
}

function Fact({ icon: Icon, children, label, className = '' }: FactProps) {
  return (
    <span
      title={label}
      className={`relative inline-flex items-center gap-1 whitespace-nowrap ${className}`}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {children && <span aria-hidden="true">{children}</span>}
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function DueDate({ card, column }: CardProps) {
  const messages = useMessages();
  const locale = useLocale();
  const { today } = useBoardInfo();
  if (card.dueDate === null) return null;
  const day = formatDay(card.dueDate, locale);
  const shortDay = formatShortDay(card.dueDate, locale);
  return isOverdue(card, column, today) ? (
    <Fact icon={CalendarClock} label={messages.overdue(day)} className="font-semibold text-alert">
      {shortDay}
    </Fact>
  ) : (
    <Fact icon={CalendarDays} label={messages.dueOn(day)}>
      {shortDay}
    </Fact>
  );
}

const PRIORITY_ICONS: Record<Priority, LucideIcon> = {
  low: ChevronDown,
  normal: Equal,
  high: ChevronsUp,
  urgent: CircleAlert,
};

interface PriorityMarkProps extends Pick<Card, 'priority'> {
  isIconOnly?: boolean;
}

export function PriorityMark({ priority, isIconOnly = false }: PriorityMarkProps) {
  const messages = useMessages();
  const name = messages.priorities[priority];
  return (
    <Fact
      icon={PRIORITY_ICONS[priority]}
      label={name}
      className={priority === 'urgent' ? 'font-semibold text-alert' : ''}
    >
      {isIconOnly ? undefined : name}
    </Fact>
  );
}

export function Assignee({ card, isIconOnly }: { card: Card; isIconOnly?: boolean }) {
  const { board } = useBoardInfo();
  const person = board.people.find(({ id }) => id === card.assigneeId);
  return person && <PersonMark person={person} isIconOnly={isIconOnly ?? false} />;
}

export function CardLabels({ card }: { card: Card }) {
  const { board } = useBoardInfo();
  return board.labels
    .filter((label) => card.labelIds.includes(label.id))
    .map((label) => <LabelMark key={label.id} label={label} />);
}

function Progress({ card }: { card: Card }) {
  const messages = useMessages();
  const done = countDone(card.checklist);
  const total = card.checklist.length;
  if (total === 0) return null;
  return (
    <Fact
      icon={ListChecks}
      label={messages.checklistProgress(done, total)}
      className={done === total ? 'text-accent' : ''}
    >
      {`${done}/${total}`}
    </Fact>
  );
}

/** What a card shows on the board, also used for the copy that follows the pointer. */
export function CardFacts({ card, column }: CardProps) {
  const messages = useMessages();
  const { board } = useBoardInfo();
  const comments = card.comments.length;
  return (
    <span className="flex flex-col gap-2">
      <span className={`font-medium break-words ${column.isDone ? 'text-muted' : ''}`}>
        {card.title}
      </span>
      {/* First for the eye, after the title for screen readers. */}
      {card.labelIds.length > 0 && (
        <span className="-order-1 flex flex-wrap gap-1">
          <CardLabels card={card} />
        </span>
      )}
      <BlockedMark card={card} column={column} />
      <span className="flex items-end justify-between gap-2 text-xs text-muted">
        <span className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1">
          <span>{getCardKey(board, card)}</span>
          {card.priority !== 'normal' && <PriorityMark priority={card.priority} isIconOnly />}
          <DueDate card={card} column={column} />
          <Progress card={card} />
          {comments > 0 && (
            <Fact icon={MessageSquare} label={messages.commentCount(comments)}>
              {String(comments)}
            </Fact>
          )}
        </span>
        <Assignee card={card} isIconOnly />
      </span>
    </span>
  );
}
