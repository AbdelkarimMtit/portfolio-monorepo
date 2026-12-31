import { describe, expect, it } from 'vitest';
import { AT, makeBoard, makeCard } from '@/test/boards';
import { boardSchema } from './board';
import { boardReducer } from './boardReducer';
import { getBlockedCards, getPossibleBlockers, listOpenBlockers } from './dependencies';
import { getVisibleColumns } from './visibleColumns';

const board = makeBoard(
  { todo: ['a', 'b', 'c'], doing: ['d'], done: ['e'] },
  {
    cards: [
      makeCard('a', { number: 1, blockedBy: ['b', 'd', 'e'] }),
      makeCard('b', { number: 2, blockedBy: ['c'] }),
      makeCard('e', { number: 5, blockedBy: ['c'] }),
    ],
  },
);
const idsOf = (cards: { id: string }[]) => cards.map(({ id }) => id);
const cardOf = (id: string) => board.cards[id] ?? makeCard(id);

describe('dependencies', () => {
  it('names only blockers that are not finished', () => {
    expect(listOpenBlockers(board, cardOf('a'))).toBe('KAN-2, KAN-4');
    expect(listOpenBlockers(board, cardOf('c'))).toBe('');
  });

  it('no longer counts an archived blocker, but keeps it for a restore', () => {
    const next = boardReducer(board, { type: 'archiveCard', at: AT, cardId: 'c' });
    expect(listOpenBlockers(next, cardOf('b'))).toBe('');
    expect(next.cards.b?.blockedBy).toEqual(['c']);
  });

  it('lists the open cards that wait', () => {
    expect(idsOf(getBlockedCards(board, 'c'))).toEqual(['b']);
  });

  it('never offers a card that already waits for this one', () => {
    expect(idsOf(getPossibleBlockers(board, 'c'))).toEqual(['d']);
    expect(idsOf(getPossibleBlockers(board, 'a'))).toEqual(['b', 'c', 'd']);
    expect(idsOf(getPossibleBlockers(board, null))).toEqual(['a', 'b', 'c', 'd']);
  });

  it('survives a circle from a file', () => {
    const circle = makeBoard(
      { todo: ['x', 'y', 'z'] },
      { cards: [makeCard('x', { blockedBy: ['y'] }), makeCard('y', { blockedBy: ['x'] })] },
    );
    expect(idsOf(getPossibleBlockers(circle, 'z'))).toEqual(['x', 'y']);
  });

  it('forgets a deleted blocker', () => {
    const withoutCard = boardReducer(board, { type: 'deleteCard', cardId: 'd' });
    expect(withoutCard.cards.a?.blockedBy).toEqual(['b', 'e']);
    const withoutColumn = boardReducer(board, { type: 'deleteColumn', columnId: 'done' });
    expect(withoutColumn.cards.a?.blockedBy).toEqual(['b', 'd']);
    expect(boardSchema.safeParse(withoutColumn).success).toBe(true);
  });

  it('refuses a card that blocks itself or that a missing card blocks', () => {
    for (const blockedBy of [['a'], ['none']]) {
      const cards = { ...board.cards, a: makeCard('a', { blockedBy }) };
      expect(boardSchema.safeParse({ ...board, cards }).success).toBe(false);
    }
  });

  it('filters blocked cards', () => {
    const find = (query: string) =>
      getVisibleColumns(board, query, '2026-05-04').flatMap(({ cards }) => idsOf(cards));
    expect(find('is:blocked')).toEqual(['a', 'b']);
    expect(find('is:late')).toEqual([]);
  });
});
