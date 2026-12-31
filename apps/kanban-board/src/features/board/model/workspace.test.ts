import { expect, it } from 'vitest';
import { makeBoard } from '@/test/boards';
import { createHistory, HISTORY_LIMIT, record, redo, undo } from './history';
import {
  createWorkspace,
  findChangedBoard,
  workspaceReducer,
  workspaceSchema,
  type WorkspaceAction,
} from './workspace';

const first = makeBoard({ todo: [] }, { id: 'first' });
const second = makeBoard({ todo: [] }, { id: 'second' });
const workspace = createWorkspace(first, second);

it('changes one board and leaves the others', () => {
  const next = workspaceReducer(workspace, {
    type: 'changeBoard',
    boardId: 'second',
    actions: [{ type: 'renameBoard', name: 'New' }],
  });
  expect(next.boards[0]).toBe(first);
  expect(findChangedBoard(workspace, next)?.name).toBe('New');
});

it('adds and deletes boards, but never the last', () => {
  const single = workspaceReducer(workspace, { type: 'deleteBoard', boardId: 'second' });
  expect(single.boards).toEqual([first]);
  expect(workspaceReducer(single, { type: 'deleteBoard', boardId: 'first' })).toBe(single);
  expect(workspaceReducer(single, { type: 'addBoard', board: second })).toEqual(workspace);
});

it.each<WorkspaceAction>([
  { type: 'changeBoard', boardId: 'none', actions: [{ type: 'renameBoard', name: 'New' }] },
  { type: 'changeBoard', boardId: 'first', actions: [{ type: 'renameBoard', name: 'Board' }] },
  { type: 'deleteBoard', boardId: 'none' },
])('returns the same workspace for %j', (action) => {
  expect(workspaceReducer(workspace, action)).toBe(workspace);
});

it('refuses two boards with one id', () => {
  expect(workspaceSchema.safeParse(createWorkspace(first, first)).success).toBe(false);
});

it('walks back and forth through the history', () => {
  const start = createHistory(1);
  const changed = record(record(start, 2), 3);
  expect(undo(changed).present).toBe(2);
  expect(redo(undo(changed))).toEqual(changed);
  expect(record(undo(changed), 4).future).toEqual([]);
  expect(undo(start)).toBe(start);
  expect(redo(start)).toBe(start);
  expect(record(start, 1)).toBe(start);
});

it('forgets the oldest steps', () => {
  let history = createHistory(0);
  for (let step = 1; step <= HISTORY_LIMIT + 5; step++) history = record(history, step);
  expect(history.past).toHaveLength(HISTORY_LIMIT);
  expect(history.past[0]).toBe(5);
});
