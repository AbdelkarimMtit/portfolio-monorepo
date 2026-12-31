import type { ComponentProps } from 'react';

interface CardButtonProps extends ComponentProps<'button'> {
  cardId: string;
  isCursor: boolean;
}

/** The part of a card that takes the focus. Only the card with the cursor is a tab stop. */
export function CardButton({ cardId, isCursor, className = '', ...props }: CardButtonProps) {
  return (
    <button
      type="button"
      data-card-id={cardId}
      tabIndex={isCursor ? 0 : -1}
      className={`group block w-full text-left outline-none hover:bg-raised focus:bg-accent focus:text-on-accent ${className}`}
      {...props}
    />
  );
}
