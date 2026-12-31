import { ArrowDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { useMessages } from '@/shared/i18n';
import { getCardKey, type Card } from '../model/board';
import { SORT_KEYS, type CardRow, type SortKey } from '../model/cardList';
import type { Cursor } from '../useCursor';
import { useBoardInfo } from './BoardInfo';
import { BlockedMark } from './BlockedMark';
import { CardButton } from './CardButton';
import { Assignee, CardLabels, DueDate, PriorityMark } from './CardFacts';
import { StatusRing } from './StatusRing';

interface ListViewProps {
  rows: CardRow[];
  sortKey: SortKey;
  cursor: Cursor;
  onSort: (sortKey: SortKey) => void;
  onOpenCard: (card: Card) => void;
}

/** All cards in one table. The title is the button, so a row reads as one line of text. */
export function ListView({ rows, sortKey, cursor, onSort, onOpenCard }: ListViewProps) {
  const messages = useMessages();
  const { board } = useBoardInfo();
  const headings: Record<SortKey, string> = {
    number: messages.key,
    title: messages.title,
    status: messages.status,
    priority: messages.priority,
    due: messages.dueDate,
  };

  function heading(key: SortKey) {
    const isSorted = key === sortKey;
    return (
      <Cell key={key} as="th" isSorted={isSorted}>
        <button
          type="button"
          title={messages.sortedBy(headings[key])}
          onClick={() => {
            onSort(key);
          }}
          className={`inline-flex min-h-10 items-center gap-1 hover:text-ink ${isSorted ? 'text-ink' : 'text-muted'}`}
        >
          {headings[key]}
          {isSorted && <ArrowDown aria-hidden="true" className="size-3.5" />}
        </button>
      </Cell>
    );
  }

  if (rows.length === 0) return <p className="px-5 py-3 text-muted">{messages.noMatches}</p>;
  return (
    <div className="mx-3 mb-4 overflow-auto rounded-2xl border border-rule bg-raised sm:mx-5">
      <table className="w-full min-w-4xl text-left">
        <thead className="sticky top-0 z-10 bg-raised">
          <tr className="border-b border-rule">
            {[...SORT_KEYS].sort(byColumnOrder).map(heading)}
            <Cell as="th">
              <span className="text-muted">{messages.assignee}</span>
            </Cell>
            <Cell as="th">
              <span className="text-muted">{messages.labels}</span>
            </Cell>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ card, column }) => (
            <tr key={card.id} className="border-b border-rule last:border-b-0 hover:bg-ground">
              <Cell>
                <span className="text-muted">{getCardKey(board, card)}</span>
              </Cell>
              <td className="w-1/2 p-0">
                <CardButton
                  card={card}
                  cursor={cursor}
                  onOpenCard={onOpenCard}
                  className="rounded-lg px-3 py-3 font-medium"
                >
                  <span className="flex flex-wrap items-center gap-x-3">
                    {card.title} <BlockedMark card={card} column={column} />
                  </span>
                </CardButton>
              </td>
              <Cell>
                <span className="flex items-center gap-2">
                  <StatusRing columnId={column.id} />
                  {column.title}
                </span>
              </Cell>
              <Cell>
                <PriorityMark priority={card.priority} />
              </Cell>
              <Cell>
                <DueDate card={card} column={column} />
              </Cell>
              <Cell>
                <Assignee card={card} />
              </Cell>
              <Cell>
                <span className="flex gap-1">
                  <CardLabels card={card} />
                </span>
              </Cell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const COLUMN_ORDER: SortKey[] = ['number', 'title', 'status', 'priority', 'due'];

function byColumnOrder(first: SortKey, second: SortKey): number {
  return COLUMN_ORDER.indexOf(first) - COLUMN_ORDER.indexOf(second);
}

interface CellProps {
  as?: 'td' | 'th';
  isSorted?: boolean;
  children: ReactNode;
}

function Cell({ as: Tag = 'td', isSorted = false, children }: CellProps) {
  return (
    <Tag
      className="px-4 font-[inherit] whitespace-nowrap"
      aria-sort={isSorted ? 'ascending' : undefined}
    >
      {children}
    </Tag>
  );
}
