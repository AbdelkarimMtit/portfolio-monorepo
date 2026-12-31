import type { ComponentProps } from 'react';
import type { Card } from '../model/board';
import type { Cursor } from '../useCursor';

interface CardButtonProps extends ComponentProps<'button'> {
  card: Card;
  cursor: Cursor;
  onOpenCard: (card: Card) => void;
}

/** The part of a card that takes the focus. Only the card with the cursor is a tab stop. */
export function CardButton({
  card,
  cursor,
  onOpenCard,
  className = '',
  ...props
}: CardButtonProps) {
  return (
    <button
      type="button"
      data-card-id={card.id}
      tabIndex={card.id === cursor.cardId ? 0 : -1}
      onFocus={() => {
        cursor.set(card.id);
      }}
      onClick={() => {
        onOpenCard(card);
      }}
      className={`block w-full text-left outline-offset-0 focus:outline-2 focus:outline-accent ${className}`}
      {...props}
    />
  );
}
