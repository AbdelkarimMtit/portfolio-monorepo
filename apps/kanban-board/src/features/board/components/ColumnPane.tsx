import { useDroppable } from '@dnd-kit/core';
import { useId, type ReactNode } from 'react';
import { useMessages } from '@/shared/i18n';
import { isOverLimit } from '../model/board';
import type { VisibleColumn } from '../model/visibleColumns';
import { DropLine } from './CardItem';

const QUIET_BUTTON = 'min-h-10 px-3 text-muted hover:bg-ink hover:text-ground';

function ColumnCount({ column }: { column: VisibleColumn }) {
  const messages = useMessages();
  const count = messages.cardCount(column.cards.length, column.total);
  if (column.limit === null) return <span className="text-muted">{count}</span>;
  const isOver = isOverLimit(column);
  return (
    <span className={isOver ? 'text-alert' : 'text-muted'}>
      {count}, {messages.limitOf(column.limit)}
      {isOver && <span className="sr-only">, {messages.overLimit}</span>}
    </span>
  );
}

interface ColumnPaneProps {
  column: VisibleColumn;
  isDropTargetAtEnd: boolean;
  onEdit: () => void;
  onAddCard: () => void;
  children: ReactNode;
}

export function ColumnPane({
  column,
  isDropTargetAtEnd,
  onEdit,
  onAddCard,
  children,
}: ColumnPaneProps) {
  const messages = useMessages();
  const headingId = useId();
  const { setNodeRef } = useDroppable({ id: column.id });
  const isFiltered = column.cards.length < column.total;
  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className="flex min-w-72 flex-1 snap-start flex-col border-r border-rule last:border-r-0"
    >
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-rule bg-ground pl-3">
        <h2 id={headingId} className="min-w-0 flex-1 truncate">
          {column.title}
        </h2>
        <ColumnCount column={column} />
        <button
          type="button"
          aria-label={messages.editColumn(column.title)}
          onClick={onEdit}
          className={QUIET_BUTTON}
        >
          <span aria-hidden="true">···</span>
        </button>
      </header>
      {column.cards.length > 0 ? (
        <ul>{children}</ul>
      ) : (
        <p className="px-3 py-2 text-muted">
          {isFiltered ? messages.noMatches : messages.emptyColumn}
        </p>
      )}
      <div className="relative">
        {isDropTargetAtEnd && <DropLine />}
        <button
          type="button"
          aria-label={messages.newCardIn(column.title)}
          onClick={onAddCard}
          className={`${QUIET_BUTTON} w-full text-left`}
        >
          + {messages.newCard}
        </button>
      </div>
    </section>
  );
}
