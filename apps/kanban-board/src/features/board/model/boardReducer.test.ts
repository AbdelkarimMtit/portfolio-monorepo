import { describe, expect, it } from 'vitest';
import { AT, layoutOf, makeBoard, makeCard } from '@/test/boards';
import { boardSchema, EMPTY_DRAFT } from './board';
import { ACTIVITY_LIMIT, boardReducer, type BoardAction } from './boardReducer';

const board = makeBoard({ todo: ['a', 'b', 'c'], doing: ['d'], done: [] });

function move(cardId: string, columnId: string, beforeCardId: string | null) {
  return boardReducer(board, { type: 'moveCard', at: AT, cardId, columnId, beforeCardId });
}

describe('cards', () => {
  it('adds a card at the end with the next number and its first history entry', () => {
    const next = boardReducer(board, {
      type: 'addCard',
      at: AT,
      columnId: 'todo',
      cardId: 'e',
      draft: { ...EMPTY_DRAFT, title: 'New' },
    });
    expect(layoutOf(next).todo).toEqual(['a', 'b', 'c', 'e']);
    expect(next.cards.e).toMatchObject({ number: 5, activity: [{ type: 'created', at: AT }] });
    expect(next.cards.e?.path).toEqual([{ columnId: 'todo', at: AT }]);
    expect(next.nextNumber).toBe(6);
  });

  it('never gives a number twice, also after a delete', () => {
    const without = boardReducer(board, { type: 'deleteCard', cardId: 'd' });
    const next = boardReducer(without, {
      type: 'addCard',
      at: AT,
      columnId: 'todo',
      cardId: 'e',
      draft: { ...EMPTY_DRAFT, title: 'New' },
    });
    expect(next.cards.e?.number).toBe(5);
  });

  it('writes an edit to the history', () => {
    const draft = { ...EMPTY_DRAFT, title: 'Changed' };
    const next = boardReducer(board, { type: 'updateCard', at: AT, cardId: 'a', draft });
    expect(next.cards.a).toMatchObject({ title: 'Changed', activity: [{ type: 'edited' }] });
  });

  it('keeps only the latest history entries', () => {
    const activity = Array.from({ length: ACTIVITY_LIMIT }, () => ({
      type: 'edited' as const,
      at: AT,
    }));
    const full = makeBoard({ todo: ['a'], done: [] }, { cards: [makeCard('a', { activity })] });
    const action: BoardAction = { type: 'archiveCard', at: AT, cardId: 'a' };
    const next = boardReducer(full, action);
    expect(next.cards.a?.activity).toHaveLength(ACTIVITY_LIMIT);
    expect(next.cards.a?.activity.at(-1)?.type).toBe('archived');
  });

  it('remembers each column the card was in, but no move inside of one', () => {
    const later = '2026-05-05T10:00:00.000Z';
    const steps: BoardAction[] = [
      { type: 'moveCard', at: AT, cardId: 'a', columnId: 'doing', beforeCardId: null },
      { type: 'moveCard', at: later, cardId: 'a', columnId: 'doing', beforeCardId: 'd' },
      { type: 'archiveCard', at: later, cardId: 'a' },
      { type: 'restoreCard', at: later, cardId: 'a' },
    ];
    expect(steps.reduce(boardReducer, board).cards.a?.path).toEqual([
      { columnId: 'doing', at: AT },
    ]);
  });

  it.each([
    ['down in its column', 'a', 'todo', 'c', { todo: ['b', 'a', 'c'], doing: ['d'] }],
    ['up in its column', 'c', 'todo', 'a', { todo: ['c', 'a', 'b'], doing: ['d'] }],
    ['to the end', 'a', 'todo', null, { todo: ['b', 'c', 'a'], doing: ['d'] }],
    ['to another column', 'a', 'doing', 'd', { todo: ['b', 'c'], doing: ['a', 'd'] }],
  ])('moves a card %s', (_, cardId, columnId, beforeCardId, expected) => {
    expect(layoutOf(move(cardId, columnId, beforeCardId))).toEqual({ ...expected, done: [] });
  });

  it('writes a move to the history only when the column changes', () => {
    expect(move('a', 'doing', null).cards.a?.activity).toEqual([
      { type: 'moved', at: AT, from: 'todo', to: 'doing' },
    ]);
    expect(move('a', 'todo', null).cards.a?.activity).toEqual([]);
  });

  it('archives a card and restores it to its column', () => {
    const archived = boardReducer(board, { type: 'archiveCard', at: AT, cardId: 'd' });
    expect(layoutOf(archived).doing).toEqual([]);
    expect(archived.archive).toEqual([{ cardId: 'd', columnId: 'doing' }]);
    expect(boardSchema.safeParse(archived).success).toBe(true);

    const restored = boardReducer(archived, { type: 'restoreCard', at: AT, cardId: 'd' });
    expect(layoutOf(restored)).toEqual(layoutOf(board));
    expect(restored.archive).toEqual([]);
  });

  it('restores to the first column when the old one is gone', () => {
    const next = [
      { type: 'archiveCard', at: AT, cardId: 'd' } as const,
      { type: 'deleteColumn', columnId: 'doing' } as const,
      { type: 'restoreCard', at: AT, cardId: 'd' } as const,
    ].reduce<typeof board>(boardReducer, board);
    expect(layoutOf(next).todo).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('columns, labels and the board', () => {
  it('adds, changes and moves a column', () => {
    const draft = { title: 'Review', limit: 2, isDone: false };
    const added = boardReducer(board, { type: 'addColumn', columnId: 'review', draft });
    const shifted = boardReducer(added, { type: 'shiftColumn', columnId: 'review', offset: -1 });
    expect(Object.keys(layoutOf(shifted))).toEqual(['todo', 'doing', 'review', 'done']);

    const changed = boardReducer(added, {
      type: 'updateColumn',
      columnId: 'review',
      draft: { ...draft, limit: null },
    });
    expect(changed.columns.at(-1)).toMatchObject({ title: 'Review', limit: null });
  });

  it('deletes a column with its cards', () => {
    const next = boardReducer(board, { type: 'deleteColumn', columnId: 'todo' });
    expect(Object.keys(next.cards)).toEqual(['d']);
  });

  it('adds, renames and deletes a label, also on the cards', () => {
    const label = { id: 'bug', name: 'Bug', tone: 'red' } as const;
    const other = { id: 'idea', name: 'Idea', tone: 'blue' } as const;
    const tagged = makeBoard(
      { todo: ['a', 'b'] },
      { labels: [other], cards: [makeCard('a', { labelIds: ['bug', 'idea'] })] },
    );
    const added = boardReducer(tagged, { type: 'saveLabel', label });
    const renamed = boardReducer(added, { type: 'saveLabel', label: { ...label, name: 'Defect' } });
    expect(renamed.labels).toEqual([other, { ...label, name: 'Defect' }]);

    const deleted = boardReducer(renamed, { type: 'deleteLabel', labelId: 'bug' });
    expect(deleted.labels).toEqual([other]);
    expect(deleted.cards.a?.labelIds).toEqual(['idea']);
  });

  it('leaves the cards of a deleted person without anyone', () => {
    const person = { id: 'ana', name: 'Ana', tone: 'green' } as const;
    const added = boardReducer(board, { type: 'savePerson', person });
    const draft = { ...EMPTY_DRAFT, title: 'Card a', assigneeId: 'ana' };
    const assigned = boardReducer(added, { type: 'updateCard', at: AT, cardId: 'a', draft });
    expect(assigned.cards.a?.assigneeId).toBe('ana');

    const deleted = boardReducer(assigned, { type: 'deletePerson', personId: 'ana' });
    expect(deleted.people).toEqual([]);
    expect(deleted.cards.a?.assigneeId).toBeNull();
    expect(boardSchema.safeParse(deleted).success).toBe(true);
  });

  it('renames the board and keeps the key of the cards', () => {
    const next = boardReducer(board, { type: 'renameBoard', name: 'Other' });
    expect(next).toMatchObject({ name: 'Other', key: 'KAN' });
  });
});

describe('actions without effect', () => {
  const draft = { title: 'todo', limit: null, isDone: false };
  const label = { id: 'bug', name: 'Bug', tone: 'red' } as const;
  const labelled = { ...board, labels: [label], people: [label] };

  it.each<BoardAction>([
    { type: 'addCard', at: AT, columnId: 'none', cardId: 'e', draft: EMPTY_DRAFT },
    { type: 'updateCard', at: AT, cardId: 'none', draft: EMPTY_DRAFT },
    { type: 'updateCard', at: AT, cardId: 'a', draft: { ...EMPTY_DRAFT, title: 'Card a' } },
    { type: 'moveCard', at: AT, cardId: 'none', columnId: 'todo', beforeCardId: null },
    { type: 'moveCard', at: AT, cardId: 'c', columnId: 'todo', beforeCardId: null },
    { type: 'moveCard', at: AT, cardId: 'a', columnId: 'doing', beforeCardId: 'none' },
    { type: 'archiveCard', at: AT, cardId: 'none' },
    { type: 'restoreCard', at: AT, cardId: 'a' },
    { type: 'deleteCard', cardId: 'none' },
    { type: 'updateColumn', columnId: 'todo', draft },
    { type: 'updateColumn', columnId: 'none', draft },
    { type: 'shiftColumn', columnId: 'todo', offset: -1 },
    { type: 'shiftColumn', columnId: 'done', offset: 1 },
    { type: 'deleteColumn', columnId: 'none' },
    { type: 'saveLabel', label },
    { type: 'deleteLabel', labelId: 'none' },
    { type: 'savePerson', person: label },
    { type: 'deletePerson', personId: 'none' },
    { type: 'renameBoard', name: 'Board' },
  ])('returns the same board for %j', (action) => {
    expect(boardReducer(labelled, action)).toBe(labelled);
  });
});
