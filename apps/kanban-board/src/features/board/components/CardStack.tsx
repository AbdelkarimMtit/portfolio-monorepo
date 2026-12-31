import type { Card } from '../model/board';
import type { Drop } from '../model/dropTarget';
import type { VisibleColumn } from '../model/visibleColumns';
import type { Cursor } from '../useCursor';
import { CardItem } from './CardItem';

export interface CardStackProps {
  /** Names the list where no heading does. */
  label?: string;
  column: VisibleColumn;
  cursor: Cursor;
  drop: Drop | null;
  onOpenCard: (card: Card) => void;
}

/** The cards of one column, or of the part of it that is in a lane. */
export function CardStack({ label, column, cursor, drop, onOpenCard }: CardStackProps) {
  return (
    <ul aria-label={label} className="grid grid-cols-[minmax(0,1fr)] gap-2">
      {column.cards.map((card) => (
        <CardItem
          key={card.id}
          card={card}
          column={column}
          cursor={cursor}
          isDropTarget={drop?.beforeCardId === card.id}
          onOpenCard={onOpenCard}
        />
      ))}
    </ul>
  );
}
