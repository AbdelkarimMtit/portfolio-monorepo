import type { VisibleColumn } from './visibleColumns';

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Destination {
  columnId: string;
  beforeCardId: string | null;
}

interface Position {
  columnIndex: number;
  column: VisibleColumn;
  row: number;
}

function locate(columns: VisibleColumn[], cardId: string): Position | null {
  for (const [columnIndex, column] of columns.entries()) {
    const row = column.cards.findIndex((card) => card.id === cardId);
    if (row !== -1) return { columnIndex, column, row };
  }
  return null;
}

const STEPS: Record<Direction, { row: number; column: number }> = {
  up: { row: -1, column: 0 },
  down: { row: 1, column: 0 },
  left: { row: 0, column: -1 },
  right: { row: 0, column: 1 },
};

function findColumnWithCards(columns: VisibleColumn[], from: number, step: number) {
  for (let index = from + step; columns[index]; index += step) {
    const column = columns[index];
    if (column && column.cards.length > 0) return column;
  }
  return null;
}

/** The card the cursor reaches from another one. Empty columns are skipped, edges stop it. */
export function getNeighbour(
  columns: VisibleColumn[],
  cardId: string,
  direction: Direction,
): string {
  const from = locate(columns, cardId);
  if (!from) return cardId;
  const step = STEPS[direction];
  if (step.row !== 0) return from.column.cards[from.row + step.row]?.id ?? cardId;

  const cards = findColumnWithCards(columns, from.columnIndex, step.column)?.cards ?? [];
  return (cards[from.row] ?? cards.at(-1))?.id ?? cardId;
}

/** Where a card lands when it is moved one step, or null when it is already at the edge. */
export function getMoveDestination(
  columns: VisibleColumn[],
  cardId: string,
  direction: Direction,
): Destination | null {
  const from = locate(columns, cardId);
  if (!from) return null;
  const step = STEPS[direction];
  const target = columns[from.columnIndex + step.column];
  const row = from.row + step.row;
  if (!target || (step.row !== 0 && !target.cards[row])) return null;

  // Going down, the card passes its neighbour, so it lands before the one after it.
  const before = target.cards[direction === 'down' ? row + 1 : row];
  return { columnId: target.id, beforeCardId: before?.id ?? null };
}

/** The card that takes the cursor when this one goes away: the next, else the previous. */
export function getSuccessor(columns: VisibleColumn[], cardId: string): string | null {
  const from = locate(columns, cardId);
  if (!from) return null;
  const { cards } = from.column;
  return (cards[from.row + 1] ?? cards[from.row - 1])?.id ?? null;
}
