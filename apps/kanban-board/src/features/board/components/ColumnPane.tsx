import { useDroppable } from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import { useId } from 'react';
import { useMessages } from '@/shared/i18n';
import { DropLine } from './CardItem';
import { CardStack, type CardStackProps } from './CardStack';
import { ColumnHeader } from './ColumnHeader';

interface ColumnPaneProps extends CardStackProps {
  cellId: string;
  isDropTargetAtEnd: boolean;
  onEdit: () => void;
  onAddCard: () => void;
}

export function ColumnPane({
  cellId,
  isDropTargetAtEnd,
  onEdit,
  onAddCard,
  ...stack
}: ColumnPaneProps) {
  const messages = useMessages();
  const headingId = useId();
  const { setNodeRef } = useDroppable({ id: cellId });
  const { column } = stack;
  const isFiltered = column.cards.length < column.total;
  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className="flex max-h-full max-w-96 min-w-[min(18rem,calc(100vw-4rem))] flex-1 snap-start flex-col rounded-2xl bg-tray lg:min-w-62"
    >
      <ColumnHeader id={headingId} column={column} onEdit={onEdit} />
      <div className="min-h-0 overflow-y-auto px-2 pt-0.5 pb-1">
        {column.cards.length > 0 ? (
          <CardStack {...stack} />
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
