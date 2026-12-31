import { useEffect, useEffectEvent, useState } from 'react';

export interface Cursor {
  cardId: string | null;
  /** Remembers the card without touching the focus. */
  set: (cardId: string) => void;
  /** Moves the focus to the card, also when it only appears with the next render. */
  focus: (cardId?: string | null) => void;
}

/** The card that the keyboard acts on. When it is not visible, the first visible card takes over. */
export function useCursor(visibleCardIds: string[]): Cursor {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);
  const isVisible = chosenId !== null && visibleCardIds.includes(chosenId);
  const cardId = isVisible ? chosenId : (visibleCardIds[0] ?? null);

  const focusCurrentCard = useEffectEvent(() => {
    if (cardId === null) return;
    document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(cardId)}"]`)?.focus();
  });

  useEffect(() => {
    if (focusRequest > 0) focusCurrentCard();
  }, [focusRequest]);

  return {
    cardId,
    set: setChosenId,
    focus: (nextId = cardId) => {
      setChosenId(nextId);
      setFocusRequest((count) => count + 1);
    },
  };
}
