import { DndContext, DragOverlay } from '@dnd-kit/core';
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
  onMoveCard,
}: BoardViewProps) {
  const { drag, contextProps } = useCardDrag(columns, onMoveCard);
  const draggedCard = columns
    .flatMap((column) => column.cards.map((card) => ({ card, column })))
    .find(({ card }) => card.id === drag?.cardId);

  return (
    <DndContext accessibility={SILENT} {...contextProps}>
      <div className="flex flex-1 snap-x overflow-auto">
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
      </div>
      <DragOverlay dropAnimation={null}>
        {draggedCard && (
          <div className="border border-accent bg-raised px-3 py-2">
            <CardFacts {...draggedCard} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
