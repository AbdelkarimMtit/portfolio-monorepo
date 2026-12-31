import type { Lane } from './lanes';
import type { Destination } from './navigation';

interface Box {
  top: number;
  height: number;
}

export interface Drop extends Destination {
  laneId: string;
}

function middle({ top, height }: Box): number {
  return top + height / 2;
}

/** Names the place where a lane and a column meet. */
export function getCellId(laneId: string, columnId: string): string {
  return `${laneId}/${columnId}`;
}

/**
 * Where a dragged card would land. `overId` is a cell or a card: over a cell it goes
 * to the end, over a card it goes before or after it, depending on which half it covers.
 */
export function getDrop(lanes: Lane[], overId: string, dragged: Box, over: Box): Drop | null {
  for (const { id: laneId, columns } of lanes) {
    for (const { id: columnId, cards } of columns) {
      if (getCellId(laneId, columnId) === overId) return { laneId, columnId, beforeCardId: null };
      const index = cards.findIndex((card) => card.id === overId);
      if (index === -1) continue;
      const before = middle(dragged) < middle(over) ? cards[index] : cards[index + 1];
      return { laneId, columnId, beforeCardId: before?.id ?? null };
    }
  }
  return null;
}
