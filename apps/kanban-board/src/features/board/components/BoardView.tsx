import { DndContext, DragOverlay } from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import { useMessages } from '@/shared/i18n';
import type { Card } from '../model/board';
import { getCellId } from '../model/dropTarget';
import type { Lane, LaneValues } from '../model/lanes';
import type { Destination } from '../model/navigation';
import type { VisibleColumn } from '../model/visibleColumns';
import type { Cursor } from '../useCursor';
import { CardFacts } from './CardFacts';
import { ColumnPane } from './ColumnPane';
import { LaneGrid } from './LaneGrid';
import { useCardDrag } from './useCardDrag';

export interface BoardViewProps {
  columns: VisibleColumn[];
  /** The same cards in rows. A board without rows has a single lane. */
  lanes: Lane[];
  cursor: Cursor;
  onOpenCard: (card: Card) => void;
  onAddCard: (columnId: string, values: LaneValues) => void;
  onEditColumn: (columnId: string) => void;
  onAddColumn: () => void;
  onMoveCard: (cardId: string, destination: Destination, values: LaneValues) => void;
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

export function BoardView({ onAddColumn, onMoveCard, ...props }: BoardViewProps) {
  const messages = useMessages();
  const { columns, lanes, cursor, onOpenCard, onAddCard, onEditColumn } = props;
  const { drag, contextProps } = useCardDrag(lanes, onMoveCard);
  const drop = drag?.drop ?? null;
  const draggedCard = columns
    .flatMap((column) => column.cards.map((card) => ({ card, column })))
    .find(({ card }) => card.id === drag?.cardId);
  const [onlyLane] = lanes.length === 1 ? lanes : [];

  return (
    <DndContext accessibility={SILENT} {...contextProps}>
      {onlyLane ? (
        <div
          // Snapping would jump to another column while the board scrolls along with a drag.
          className={`flex flex-1 scroll-px-3 items-start gap-3 overflow-auto px-3 pb-4 sm:scroll-px-5 sm:px-5 ${drag ? '' : 'snap-x'}`}
        >
          {columns.map((column) => (
            <ColumnPane
              key={column.id}
              cellId={getCellId(onlyLane.id, column.id)}
              column={column}
              cursor={cursor}
              drop={drop}
              isDropTargetAtEnd={drop?.columnId === column.id && drop.beforeCardId === null}
              onEdit={() => {
                onEditColumn(column.id);
              }}
              onAddCard={() => {
                onAddCard(column.id, onlyLane.values);
              }}
              onOpenCard={onOpenCard}
            />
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
      ) : (
        <LaneGrid {...props} drop={drop} />
      )}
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
