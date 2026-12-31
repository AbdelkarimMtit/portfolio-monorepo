import { useDroppable } from '@dnd-kit/core';
import { Ellipsis, Plus } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useMessages } from '@/shared/i18n';
import { IconButton } from '@/shared/ui';
import { isOverLimit } from '../model/board';
import type { VisibleColumn } from '../model/visibleColumns';
import { DropLine } from './CardItem';
import { StatusRing } from './StatusRing';

function ColumnCount({ column }: { column: VisibleColumn }) {
  const messages = useMessages();
  const count = messages.cardCount(column.cards.length, column.total);
  if (column.limit === null) return <span className="text-muted">{count}</span>;
  const isOver = isOverLimit(column);
  return (
    <span className={isOver ? 'font-semibold text-alert' : 'text-muted'}>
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
      className="flex max-h-full max-w-96 min-w-[min(18rem,calc(100vw-4rem))] flex-1 snap-start flex-col rounded-2xl bg-tray lg:min-w-62"
    >
      <header className="flex items-center gap-2 py-1.5 pr-1.5 pl-3.5">
        <StatusRing columnId={column.id} />
        <h2 id={headingId} className="min-w-0 truncate">
          {column.title}
        </h2>
        <ColumnCount column={column} />
        <IconButton
          icon={Ellipsis}
          label={messages.editColumn(column.title)}
          onClick={onEdit}
          className="ml-auto"
        />
      </header>
      <div className="min-h-0 overflow-y-auto px-2 pt-0.5 pb-1">
        {column.cards.length > 0 ? (
          <ul className="grid gap-2">{children}</ul>
        ) : (
          <p className="px-1.5 py-2 text-muted">
            {isFiltered ? messages.noMatches : messages.emptyColumn}
          </p>
        )}
      </div>
      <div className="relative p-2 pt-1">
        {isDropTargetAtEnd && <DropLine />}
        <button
          type="button"
          aria-label={messages.newCardIn(column.title)}
          onClick={onAddCard}
          className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2 font-medium text-muted hover:bg-hover hover:text-ink"
        >
          <Plus aria-hidden="true" className="size-4" />
          {messages.newCard}
        </button>
      </div>
    </section>
  );
}
