import { useDraggable, useDroppable } from '@dnd-kit/core';
import type { Card, Column } from '../model/board';
import { CardButton } from './CardButton';
import { CardFacts } from './CardFacts';

interface CardItemProps {
  card: Card;
  column: Pick<Column, 'isDone'>;
  isCursor: boolean;
  isDropTarget: boolean;
  onFocus: () => void;
  onOpen: () => void;
}

export function CardItem({ card, column, isCursor, isDropTarget, onFocus, onOpen }: CardItemProps) {
  const { setNodeRef: setDraggable, listeners, isDragging } = useDraggable({ id: card.id });
  const { setNodeRef: setDroppable } = useDroppable({ id: card.id });
  return (
    <li ref={setDroppable} className="relative">
      {isDropTarget && <DropLine />}
      <CardButton
        ref={setDraggable}
        {...listeners}
        cardId={card.id}
        isCursor={isCursor}
        onFocus={onFocus}
        onClick={onOpen}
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
