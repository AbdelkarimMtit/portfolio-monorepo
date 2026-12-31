import { useDraggable, useDroppable } from '@dnd-kit/core';
import type { Card, Column } from '../model/board';
import type { Cursor } from '../useCursor';
import { CardButton } from './CardButton';
import { CardFacts } from './CardFacts';

interface CardItemProps {
  card: Card;
  column: Pick<Column, 'isDone'>;
  cursor: Cursor;
  isDropTarget: boolean;
  onOpenCard: (card: Card) => void;
}

export function CardItem({ card, column, cursor, isDropTarget, onOpenCard }: CardItemProps) {
  const { setNodeRef: setDraggable, listeners, isDragging } = useDraggable({ id: card.id });
  const { setNodeRef: setDroppable } = useDroppable({ id: card.id });
  return (
    <li ref={setDroppable} className="relative">
      {isDropTarget && <DropLine />}
      <CardButton
        ref={setDraggable}
        {...listeners}
        card={card}
        cursor={cursor}
        onOpenCard={onOpenCard}
        className={`touch-manipulation rounded-xl border border-rule bg-raised p-3 shadow-card transition-shadow select-none hover:shadow-lift ${isDragging ? 'opacity-40' : ''}`}
      >
        <CardFacts card={card} column={column} />
      </CardButton>
    </li>
  );
}

export function DropLine() {
  return (
    <div
      data-testid="drop-line"
      className="absolute inset-x-1 -top-1.5 z-10 h-1 rounded-full bg-accent"
    />
  );
}
