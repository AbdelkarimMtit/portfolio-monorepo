import { describe, expect, it } from 'vitest';
import { en } from '@/shared/i18n/en';
import { AT, makeBoard, makeCard } from '@/test/boards';
import { boardSchema } from './board';
import { getCalendarDays, isMonth, shiftMonth } from './calendar';
import { getCardRows, isSortKey, type SortKey } from './cardList';
import { createStarterBoard } from './starterBoard';
import { createBoard } from './templates';
import { isViewName } from './views';
import { getVisibleColumns } from './visibleColumns';

describe('list', () => {
  const board = makeBoard(
    { todo: ['a', 'b'], done: ['c'] },
    {
      cards: [
        makeCard('a', { number: 3, title: 'Step 10', dueDate: '2026-06-01' }),
        makeCard('b', { number: 1, title: 'Step 9', priority: 'urgent' }),
        makeCard('c', { number: 2, title: 'Alpha', priority: 'low', dueDate: '2026-05-01' }),
      ],
    },
  );

  it.each<[SortKey, string]>([
    ['status', 'abc'],
    ['number', 'bca'],
    ['title', 'cba'],
    ['priority', 'bac'],
    ['due', 'cab'],
  ])('sorts by %s', (key, expected) => {
    const rows = getCardRows(getVisibleColumns(board, '', '2026-05-04'), key);
    expect(rows.map(({ card }) => card.id).join('')).toBe(expected);
  });
});

describe('calendar', () => {
  it.each([
    ['2026-05', '2026-04-27', '2026-05-31', 35],
    ['2027-02', '2027-02-01', '2027-02-28', 28],
    ['2026-08', '2026-07-27', '2026-09-06', 42],
  ])('shows %s in full weeks', (month, first, last, count) => {
    const days = getCalendarDays(month);
    expect([days[0], days.at(-1), days.length]).toEqual([first, last, count]);
  });

  it('steps over the end of a year', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });
});

it('recognises the values an address may hold', () => {
  expect([isMonth('2026-12'), isMonth('2026-13'), isMonth('')]).toEqual([true, false, false]);
  expect([isSortKey('due'), isSortKey('age')]).toEqual([true, false]);
  expect([isViewName('list'), isViewName('gantt')]).toEqual([true, false]);
});

describe('templates', () => {
  it('makes a valid board whose last column is the finished one', () => {
    const board = createBoard('Website', en.templates.software);
    expect(boardSchema.safeParse(board).success).toBe(true);
    expect(board.columns.map(({ isDone }) => isDone)).toEqual([false, false, false, false, true]);
  });

  it('fills the first board with one overdue card', () => {
    const board = createStarterBoard(en.starter, AT);
    expect(boardSchema.safeParse(board).success).toBe(true);
    expect(
      getVisibleColumns(board, 'due:overdue', '2026-05-04').flatMap(({ cards }) => cards),
    ).toHaveLength(1);
  });
});
