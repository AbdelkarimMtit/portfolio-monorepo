import { expect, it } from 'vitest';
import { makeBoard } from '@/test/boards';
import { getDropDestination } from './dropTarget';
import { getMoveDestination, getNeighbour, getSuccessor } from './navigation';
import { getVisibleColumns } from './visibleColumns';

const board = makeBoard({ todo: ['a', 'b', 'c'], doing: [], done: ['d', 'e'] });
const columns = getVisibleColumns(board, '', '2026-05-04');

it.each([
  ['a', 'down', 'b'],
  ['a', 'up', 'a'],
  ['c', 'down', 'c'],
  ['b', 'right', 'e'],
  ['c', 'right', 'e'],
  ['d', 'left', 'a'],
  ['d', 'right', 'd'],
  ['none', 'down', 'none'],
] as const)('from %s %s the cursor reaches %s', (from, direction, to) => {
  expect(getNeighbour(columns, from, direction)).toBe(to);
});

it.each([
  ['a', 'down', { columnId: 'todo', beforeCardId: 'c' }],
  ['b', 'down', { columnId: 'todo', beforeCardId: null }],
  ['c', 'down', null],
  ['b', 'up', { columnId: 'todo', beforeCardId: 'a' }],
  ['a', 'up', null],
  ['a', 'left', null],
  ['a', 'right', { columnId: 'doing', beforeCardId: null }],
  ['e', 'left', { columnId: 'doing', beforeCardId: null }],
  ['none', 'left', null],
] as const)('%s moved %s lands at %j', (cardId, direction, destination) => {
  expect(getMoveDestination(columns, cardId, direction)).toEqual(destination);
});

it('passes the cursor to the next card, else to the previous one', () => {
  expect(getSuccessor(columns, 'a')).toBe('b');
  expect(getSuccessor(columns, 'c')).toBe('b');
  expect(getSuccessor(columns, 'none')).toBeNull();
});

it('drops before or after the card under the pointer, or at the end of a column', () => {
  const over = { top: 100, height: 40 };
  const above = { top: 80, height: 40 };
  const below = { top: 120, height: 40 };
  expect(getDropDestination(columns, 'b', above, over)).toEqual({
    columnId: 'todo',
    beforeCardId: 'b',
  });
  expect(getDropDestination(columns, 'c', below, over)).toEqual({
    columnId: 'todo',
    beforeCardId: null,
  });
  expect(getDropDestination(columns, 'doing', above, over)).toEqual({
    columnId: 'doing',
    beforeCardId: null,
  });
  expect(getDropDestination(columns, 'none', above, over)).toBeNull();
});
