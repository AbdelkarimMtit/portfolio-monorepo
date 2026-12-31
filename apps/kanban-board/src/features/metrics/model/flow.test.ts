import { describe, expect, it } from 'vitest';
import {
  createStarterBoard,
  getCardRows,
  getVisibleArchive,
  getVisibleColumns,
  type Board,
} from '@/features/board';
import { en } from '@/shared/i18n/en';
import { AT, makeBoard, makeCard } from '@/test/boards';
import { getFlow, getMedian } from './flow';
import { getTicks } from './scale';

// A Monday.
const now = new Date(AT);
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

/** A path from pairs such as `['todo', 3]`: in this column since three days ago. */
const makePath = (...steps: [string, number][]) =>
  steps.map(([columnId, days]) => ({ columnId, at: daysAgo(days) }));

function measure(board: Board, query = '') {
  const open = getCardRows(getVisibleColumns(board, query, '2026-05-04'), 'status');
  return getFlow({ board, open, archived: getVisibleArchive(board, query, '2026-05-04'), now });
}

const layout = { todo: ['a'], doing: ['b'], review: ['c', 'd'], done: ['e', 'f'] };
const cards = [
  makeCard('a', { path: makePath(['todo', 9]) }),
  makeCard('b', { path: makePath(['todo', 5], ['doing', 1]) }),
  makeCard('c', { path: makePath(['todo', 9], ['doing', 8], ['review', 6]) }),
  makeCard('d', { path: makePath(['todo', 9], ['doing', 7], ['review', 2]) }),
  makeCard('e', { path: makePath(['todo', 12], ['doing', 10], ['done', 4]) }),
  makeCard('f', { path: makePath(['todo', 10], ['done', 9]) }),
];
const board = makeBoard(layout, { cards });

describe('getFlow', () => {
  it('measures from the first column and from the start of the work', () => {
    const flow = measure(board);
    expect(
      flow.finished.map(({ card, leadDays, cycleDays }) => [card.id, leadDays, cycleDays]),
    ).toEqual([
      ['f', 1, null],
      ['e', 8, 6],
    ]);
    expect([flow.leadDays, flow.cycleDays]).toEqual([4.5, 6]);
  });

  it('counts finished cards for this and the last weeks', () => {
    const flow = measure(board);
    expect([flow.doneLately, flow.doneBefore, flow.inProgress]).toEqual([1, 1, 3]);
    expect(flow.weeks).toHaveLength(8);
    expect(flow.weeks.slice(-3)).toEqual([
      { start: '2026-04-20', count: 1 },
      { start: '2026-04-27', count: 1 },
      { start: '2026-05-04', count: 0 },
    ]);
  });

  it('finds the column where the work stays the longest', () => {
    const flow = measure(board);
    expect(flow.columns).toEqual([
      { id: 'todo', title: 'todo', days: 2, current: 1 },
      { id: 'doing', title: 'doing', days: 3.5, current: 1 },
      { id: 'review', title: 'review', days: 4, current: 2 },
    ]);
    expect(flow.bottleneckId).toBe('review');
  });

  it('lists cards in progress by their time in the column', () => {
    expect(measure(board).waiting.map(({ card, days, isSlow }) => [card.id, days, isSlow])).toEqual(
      [
        ['c', 6, true],
        ['d', 2, false],
        ['b', 1, false],
      ],
    );
  });

  it('starts again when a finished card goes back, and ignores a second finished column', () => {
    const path = makePath(['todo', 20], ['done', 15], ['doing', 9], ['done', 5], ['shipped', 1]);
    const shipped = makeBoard(
      { todo: [], doing: [], done: [], shipped: ['a'] },
      { cards: [makeCard('a', { path })] },
    );
    const columns = shipped.columns.map((column) => ({
      ...column,
      isDone: ['done', 'shipped'].includes(column.id),
    }));
    const [finished] = measure({ ...shipped, columns }).finished;
    expect(finished).toMatchObject({ at: daysAgo(5), leadDays: 15, cycleDays: 4 });
  });

  it('counts archived cards, whose clock has stopped, and follows the filter', () => {
    const archived = {
      ...makeBoard({ todo: [], doing: [], done: [] }),
      archive: [
        { cardId: 'x', columnId: 'done' },
        { cardId: 'y', columnId: 'doing' },
        { cardId: 'z', columnId: 'gone' },
      ],
      cards: {
        x: makeCard('x', { path: makePath(['doing', 6], ['done', 3]) }),
        y: makeCard('y', {
          path: makePath(['doing', 30]),
          activity: [{ type: 'archived', at: daysAgo(25) }],
        }),
        z: makeCard('z'),
      },
    };
    expect(measure(archived).finished).toHaveLength(1);
    expect(measure(archived).columns[1]?.days).toBe(4);
    expect(measure(archived, 'nothing').finished).toEqual([]);
  });

  it('has nothing to say about an empty or a very old board', () => {
    const old = makeBoard(
      { todo: [], doing: ['b'], done: ['a'] },
      { cards: [makeCard('a', { path: makePath(['todo', 300], ['done', 200]) })] },
    );
    expect(measure(old)).toMatchObject({
      finished: [],
      leadDays: null,
      cycleDays: null,
      bottleneckId: null,
      waiting: [],
    });
  });

  it('shows a past and a bottleneck on the example board', () => {
    const flow = measure(createStarterBoard(en.starter, AT));
    expect(flow.finished.length).toBeGreaterThan(12);
    expect(flow.weeks.every(({ count }, index) => index === 7 || count > 0)).toBe(true);
    expect(flow.columns.find(({ id }) => id === flow.bottleneckId)?.title).toBe('Review');
  });
});

it.each([
  [[], null],
  [[3], 3],
  [[9, 1, 2], 2],
  [[4, 1, 2, 30], 3],
])('takes the middle of %j', (values, expected) => {
  expect(getMedian(values)).toBe(expected);
});

it.each([
  [0, [0, 1]],
  [3.2, [0, 1, 2, 3, 4]],
  [17, [0, 5, 10, 15, 20]],
  [4000, [0, 1000, 2000, 3000, 4000]],
])('draws round lines up to %d', (largest, expected) => {
  expect(getTicks(largest)).toEqual(expected);
});
