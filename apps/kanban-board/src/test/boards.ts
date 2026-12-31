import { EMPTY_DRAFT, type Board, type Card } from '@/features/board';

export const AT = '2026-05-04T10:00:00.000Z';

export function makeCard(id: string, changes: Partial<Card> = {}): Card {
  return { ...EMPTY_DRAFT, id, number: 1, title: `Card ${id}`, activity: [], path: [], ...changes };
}

/** Builds a board from a layout such as `{ todo: ['a', 'b'], done: [] }`. */
export function makeBoard(
  layout: Record<string, string[]>,
  { cards = [], ...changes }: Partial<Omit<Board, 'cards'>> & { cards?: Card[] } = {},
): Board {
  const ids = Object.values(layout).flat();
  const given = new Map(cards.map((card) => [card.id, card]));
  return {
    id: 'board',
    name: 'Board',
    key: 'KAN',
    nextNumber: ids.length + 1,
    columns: Object.entries(layout).map(([id, cardIds]) => ({
      id,
      title: id,
      limit: null,
      isDone: id === 'done',
      cardIds,
    })),
    labels: [],
    people: [],
    cardTemplates: [],
    archive: [],
    cards: Object.fromEntries(
      ids.map((id, index) => [id, given.get(id) ?? makeCard(id, { number: index + 1 })]),
    ),
    ...changes,
  };
}

/** The reverse of `makeBoard`, for short assertions. */
export function layoutOf(board: Board): Record<string, string[]> {
  return Object.fromEntries(board.columns.map(({ id, cardIds }) => [id, cardIds]));
}
