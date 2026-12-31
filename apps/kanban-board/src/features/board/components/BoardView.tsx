import { DndContext, DragOverlay } from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import { useMessages } from '@/shared/i18n';
import type { Card } from '../model/board';
import type { Destination } from '../model/navigation';
import type { VisibleColumn } from '../model/visibleColumns';
import type { Cursor } from '../useCursor';
import { CardFacts } from './CardFacts';
import { CardItem } from './CardItem';
import { ColumnPane } from './ColumnPane';
import { useCardDrag } from './useCardDrag';

interface BoardViewProps {
  columns: VisibleColumn[];
  cursor: Cursor;
  onOpenCard: (card: Card) => void;
  onAddCard: (columnId: string) => void;
  onEditColumn: (columnId: string) => void;
  onAddColumn: () => void;
  onMoveCard: (cardId: string, destination: Destination) => void;
}

// The app announces moves itself, in the user's language, so the texts of the library stay silent.
const SILENT = {
  announcements: {
    onDragStart: () => undefined,
    onDragOver: () => undefined,
    onDragEnd: () => undefined,
    onDragCancel: () => undefined,
  },
  screenReaderInstructions: { draggable: '' },
};

export function BoardView({
  columns,
  cursor,
  onOpenCard,
  onAddCard,
  onEditColumn,
  onAddColumn,
  onMoveCard,
}: BoardViewProps) {
  const messages = useMessages();
  const { drag, contextProps } = useCardDrag(columns, onMoveCard);
  const draggedCard = columns
    .flatMap((column) => column.cards.map((card) => ({ card, column })))
    .find(({ card }) => card.id === drag?.cardId);

  return (
    <DndContext accessibility={SILENT} {...contextProps}>
      <div className="flex flex-1 snap-x scroll-px-3 items-start gap-3 overflow-auto px-3 pb-4 sm:scroll-px-5 sm:px-5">
        {columns.map((column) => (
          <ColumnPane
            key={column.id}
            column={column}
            isDropTargetAtEnd={
              drag?.destination?.columnId === column.id && drag.destination.beforeCardId === null
            }
            onEdit={() => {
              onEditColumn(column.id);
            }}
            onAddCard={() => {
              onAddCard(column.id);
            }}
          >
            {column.cards.map((card) => (
              <CardItem
                key={card.id}
                card={card}
                column={column}
                isCursor={card.id === cursor.cardId}
                isDropTarget={drag?.destination?.beforeCardId === card.id}
                onFocus={() => {
                  cursor.set(card.id);
                }}
                onOpen={() => {
                  onOpenCard(card);
                }}
              />
            ))}
          </ColumnPane>
        ))}
        <button
          type="button"
          onClick={onAddColumn}
          className="flex min-h-11 w-44 shrink-0 snap-start items-center gap-2 rounded-2xl border border-dashed border-edge px-4 font-medium text-muted hover:bg-tray hover:text-ink"
        >
          <Plus aria-hidden="true" className="size-4" />
          {messages.newColumn}
        </button>
      </div>
      <DragOverlay dropAnimation={null}>
        {draggedCard && (
          <div className="rotate-2 cursor-grabbing rounded-xl border border-rule bg-raised p-3 shadow-float">
            <CardFacts {...draggedCard} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
