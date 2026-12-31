import { describe, expect, it } from 'vitest';
import { makeBoard, makeCard } from '@/test/boards';
import { getDrop } from './dropTarget';
import { findLane, getLanes, isLaneKey, joinLanes, type Lane, type LaneKey } from './lanes';
import { getMoveDestination, getNeighbour } from './navigation';
import { getVisibleColumns } from './visibleColumns';

const board = makeBoard(
  { todo: ['a', 'b', 'c'], done: ['d'] },
  {
    people: [
      { id: 'ana', name: 'Ana', tone: 'green' },
      { id: 'ben', name: 'Ben', tone: 'orange' },
    ],
    cards: [
      makeCard('a', { assigneeId: 'ben' }),
      makeCard('b', { priority: 'urgent' }),
      makeCard('c', { assigneeId: 'ana' }),
      makeCard('d', { assigneeId: 'ana', priority: 'low' }),
    ],
  },
);
const columns = getVisibleColumns(board, '', '2026-05-04');
const divide = (key: LaneKey | null) => getLanes(board, columns, key);
const summarize = (lanes: Lane[]) =>
  lanes.map((lane) => [
    lane.id,
    ...lane.columns.map(({ cards }) => cards.map(({ id }) => id).join('')),
  ]);

describe('lanes', () => {
  it.each<[LaneKey | null, string[][]]>([
    [null, [['all', 'abc', 'd']]],
    [
      'person',
      [
        ['ana', 'c', 'd'],
        ['ben', 'a', ''],
        ['nobody', 'b', ''],
      ],
    ],
    [
      'priority',
      [
        ['urgent', 'b', ''],
        ['high', '', ''],
        ['normal', 'ac', ''],
        ['low', '', 'd'],
      ],
    ],
  ])('divides the board by %s', (key, expected) => {
    expect(summarize(divide(key))).toEqual(expected);
  });

  it('lets the cursor walk down through all lanes, but sideways only in its own', () => {
    const lanes = divide('person');
    expect(getNeighbour(joinLanes(lanes), 'c', 'down')).toBe('a');
    expect(getNeighbour(findLane(lanes, 'a')?.columns ?? [], 'a', 'right')).toBe('a');
    expect(getNeighbour(findLane(lanes, 'c')?.columns ?? [], 'c', 'right')).toBe('d');
    expect(getMoveDestination(findLane(lanes, 'a')?.columns ?? [], 'a', 'right')).toEqual({
      columnId: 'done',
      beforeCardId: null,
    });
  });

  it('falls back to the first lane, and joins nothing without lanes', () => {
    expect(findLane(divide('person'), 'gone')?.id).toBe('ana');
    expect(joinLanes([])).toEqual([]);
    expect([isLaneKey('person'), isLaneKey('label')]).toEqual([true, false]);
  });
});

describe('drop', () => {
  const over = { top: 100, height: 40 };
  const above = { top: 80, height: 40 };
  const below = { top: 120, height: 40 };

  it.each([
    [null, 'b', above, { laneId: 'all', columnId: 'todo', beforeCardId: 'b' }],
    [null, 'c', below, { laneId: 'all', columnId: 'todo', beforeCardId: null }],
    [null, 'all/done', above, { laneId: 'all', columnId: 'done', beforeCardId: null }],
    ['person', 'ben/done', above, { laneId: 'ben', columnId: 'done', beforeCardId: null }],
    ['person', 'd', above, { laneId: 'ana', columnId: 'done', beforeCardId: 'd' }],
    [null, 'none', above, null],
  ] as const)('with rows by %s over %s', (key, overId, dragged, expected) => {
    expect(getDrop(divide(key), overId, dragged, over)).toEqual(expected);
  });
});
