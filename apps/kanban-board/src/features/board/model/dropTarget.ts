import type { Destination } from './navigation';
import type { VisibleColumn } from './visibleColumns';

interface Box {
  top: number;
  height: number;
}

function middle({ top, height }: Box): number {
  return top + height / 2;
}

/**
 * Where a dragged card would land. `overId` is a column or a card: over a column it goes
 * to the end, over a card it goes before or after it, depending on which half it covers.
 */
export function getDropDestination(
  columns: VisibleColumn[],
  overId: string,
  dragged: Box,
  over: Box,
): Destination | null {
  if (columns.some((column) => column.id === overId)) {
    return { columnId: overId, beforeCardId: null };
  }
  for (const { id, cards } of columns) {
    const index = cards.findIndex((card) => card.id === overId);
    if (index === -1) continue;
    const before = middle(dragged) < middle(over) ? cards[index] : cards[index + 1];
    return { columnId: id, beforeCardId: before?.id ?? null };
  }
  return null;
}
