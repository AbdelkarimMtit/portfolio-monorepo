import { describe, expect, it } from 'vitest';
import { makeBoard, makeCard } from '@/test/boards';
import { hasTerm, parseFilter, toggleTerm } from './cardFilter';
import { getVisibleColumns } from './visibleColumns';

const TODAY = '2026-05-04';

const board = makeBoard(
  { todo: ['report', 'menu', 'call'], done: ['old'] },
  {
    labels: [
      { id: 'bug', name: 'Big bug', tone: 'red' },
      { id: 'idea', name: 'Idea', tone: 'blue' },
    ],
    people: [{ id: 'ana', name: 'Ana Reis', tone: 'green' }],
    cards: [
      makeCard('report', {
        assigneeId: 'ana',
        title: 'Report',
        priority: 'high',
        dueDate: '2026-05-01',
      }),
      makeCard('menu', { number: 12, title: 'Café menu', labelIds: ['bug'], dueDate: TODAY }),
      makeCard('call', {
        description: 'Ask for the report',
        priority: 'urgent',
        labelIds: ['idea'],
      }),
      makeCard('old', { title: 'Old', dueDate: '2026-05-01' }),
    ],
  },
);

function find(query: string): string[] {
  return getVisibleColumns(board, query, TODAY).flatMap(({ cards }) => cards.map(({ id }) => id));
}

describe('filter', () => {
  it.each([
    ['', ['report', 'menu', 'call', 'old']],
    ['report', ['report', 'call']],
    ['ask report', ['call']],
    ['cafe', ['menu']],
    ['kan-12', ['menu']],
    ['"for the"', ['call']],
    ['label:"big bug"', ['menu']],
    ['label:"big bug" label:idea', ['menu', 'call']],
    ['person:"ana reis"', ['report']],
    ['person:none', ['menu', 'call', 'old']],
    ['priority:high priority:urgent', ['report', 'call']],
    ['priority:nothing', []],
    ['due:overdue', ['report']],
    ['due:today', ['menu']],
    ['due:week', ['menu']],
    ['due:none', ['call']],
    ['due:sometime', []],
    ['report priority:urgent', ['call']],
  ])('%s', (query, expected) => {
    expect(find(query)).toEqual(expected);
  });

  it('keeps the total of each column', () => {
    expect(getVisibleColumns(board, 'cafe', TODAY)[0]).toMatchObject({ total: 3 });
  });
});

describe('terms', () => {
  it('reads an unfinished quote', () => {
    expect(parseFilter('label:"big b')).toEqual([{ field: 'label', value: 'big b' }]);
  });

  it('adds and removes a term and leaves the rest', () => {
    const term = { field: 'label', value: 'Big bug' } as const;
    const added = toggleTerm('report', term);
    expect(added).toBe('report label:"big bug"');
    expect(hasTerm(added, term)).toBe(true);
    expect(toggleTerm(added, term)).toBe('report');
  });

  it('handles a label with a quote in its name', () => {
    const term = { field: 'label', value: '5" pipe' } as const;
    expect(hasTerm(toggleTerm('', term), term)).toBe(true);
  });
});
