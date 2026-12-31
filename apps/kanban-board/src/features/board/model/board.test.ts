import { describe, expect, it } from 'vitest';
import { makeBoard, makeCard } from '@/test/boards';
import {
  boardSchema,
  countDone,
  getCardKey,
  isOverdue,
  getInitials,
  isOverLimit,
  makeBoardKey,
} from './board';

const board = makeBoard({ todo: ['a'], done: ['b'] });

describe('boardSchema', () => {
  it('accepts a board', () => {
    expect(boardSchema.parse(board)).toEqual(board);
  });

  it('still reads a board from before cards had a path, people and blockers', () => {
    const { path, assigneeId, blockedBy, ...olderCard } = makeCard('a');
    const { people, cardTemplates, ...olderBoard } = makeBoard({ todo: ['a'] });
    const result = boardSchema.parse({ ...olderBoard, cards: { a: olderCard } });
    expect(result).toMatchObject({ people, cardTemplates });
    expect(result.cards.a).toMatchObject({ path, assigneeId, blockedBy });
  });

  it.each([
    ['a card in two columns', { columns: board.columns.map((c) => ({ ...c, cardIds: ['a'] })) }],
    ['a column that names a missing card', { cards: { a: makeCard('a') } }],
    ['a card in no column', { cards: { ...board.cards, c: makeCard('c') } }],
    [
      'a label that does not exist',
      { cards: { a: makeCard('a', { labelIds: ['x'] }), b: makeCard('b') } },
    ],
    [
      'a person who does not exist',
      { cards: { a: makeCard('a', { assigneeId: 'x' }), b: makeCard('b') } },
    ],
    ['a card under the wrong id', { cards: { a: makeCard('b'), b: makeCard('b') } }],
    ['a limit of zero', { columns: board.columns.map((c) => ({ ...c, limit: 0 })) }],
  ])('refuses %s', (_, changes) => {
    expect(boardSchema.safeParse({ ...board, ...changes }).success).toBe(false);
  });
});

it.each([
  ['Kanban', 'KAN'],
  ['Über uns', 'UBE'],
  ['Q3', 'Q3'],
  ['???', 'KAN'],
])('makes a key for %s', (name, key) => {
  expect(makeBoardKey(name)).toBe(key);
  expect(getCardKey({ key }, { number: 7 })).toBe(`${key}-7`);
});

it('is overdue only after the day and while the card is not finished', () => {
  const card = makeCard('a', { dueDate: '2026-05-04' });
  expect(isOverdue(card, { isDone: false }, '2026-05-04')).toBe(false);
  expect(isOverdue(card, { isDone: false }, '2026-05-05')).toBe(true);
  expect(isOverdue(card, { isDone: true }, '2026-05-05')).toBe(false);
  expect(isOverdue(makeCard('b'), { isDone: false }, '2026-05-05')).toBe(false);
});

it('is over the limit only above it', () => {
  expect(isOverLimit({ limit: 2, total: 2 })).toBe(false);
  expect(isOverLimit({ limit: 2, total: 3 })).toBe(true);
  expect(isOverLimit({ limit: null, total: 300 })).toBe(false);
});

it('counts the finished items', () => {
  expect(
    countDone([
      { id: '1', text: 'One', isDone: true },
      { id: '2', text: 'Two', isDone: false },
    ]),
  ).toBe(1);
});

it.each([
  ['Ana Reis', 'AR'],
  ['  mia  von lang ', 'ML'],
  ['Łukasz', 'Ł'],
  ['', ''],
])('shortens the name %j', (name, initials) => {
  expect(getInitials(name)).toBe(initials);
});
