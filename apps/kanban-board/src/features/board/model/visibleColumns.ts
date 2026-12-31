import type { Board, Card, Column } from './board';
import { createCardFilter } from './cardFilter';
import type { CardPlace } from './cardList';

export interface VisibleColumn extends Omit<Column, 'cardIds'> {
  cards: Card[];
  /** How many cards the column has, including the ones the filter hides. */
  total: number;
}

/** The board as shown: every column, with only the cards that pass the filter. */
export function getVisibleColumns(board: Board, query: string, today: string): VisibleColumn[] {
  const isVisible = createCardFilter(query);
  return board.columns.map((column) => {
    const { cardIds, ...rest } = column;
    return {
      ...rest,
      cards: cardIds
        .flatMap((id) => board.cards[id] ?? [])
        .filter((card) => isVisible(card, { board, column, today })),
      total: cardIds.length,
    };
  });
}

/** The archived cards that pass the filter, with the column they were in. */
export function getVisibleArchive(board: Board, query: string, today: string): CardPlace[] {
  const isVisible = createCardFilter(query);
  return board.archive.flatMap(({ cardId, columnId }) => {
    const card = board.cards[cardId];
    const column = board.columns.find(({ id }) => id === columnId);
    return card && column && isVisible(card, { board, column, today }) ? [{ card, column }] : [];
  });
}
