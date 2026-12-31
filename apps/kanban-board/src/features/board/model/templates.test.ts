import { describe, expect, it } from 'vitest';
import { AT, makeBoard, makeCard } from '@/test/boards';
import { boardSchema, EMPTY_DRAFT, toDraft } from './board';
import { boardReducer } from './boardReducer';
import { applyCardTemplate, makeCardTemplate } from './cardTemplates';
import { createBoardFromTemplate, makeBoardTemplate } from './templates';
import { createWorkspace, workspaceReducer } from './workspace';

const source = makeCard('a', {
  title: 'Bug report',
  description: 'What happens?',
  priority: 'high',
  labelIds: ['bug'],
  assigneeId: null,
  dueDate: '2026-05-04',
  checklist: [{ id: '1', text: 'Find the cause', isDone: true }],
  comments: [{ id: '2', text: 'Seen twice', at: AT }],
});
const template = makeCardTemplate(toDraft(source));
const board = makeBoard(
  { todo: ['a'], done: [] },
  { labels: [{ id: 'bug', name: 'Bug', tone: 'red' }], cards: [source] },
);

describe('card templates', () => {
  it('repeats the texts of a card, but not its date, comments and ticks', () => {
    const draft = applyCardTemplate({ ...EMPTY_DRAFT, title: 'Old' }, template);
    expect(draft).toMatchObject({
      title: 'Bug report',
      description: 'What happens?',
      priority: 'high',
      labelIds: ['bug'],
      dueDate: null,
      comments: [],
      checklist: [{ text: 'Find the cause', isDone: false }],
    });
    expect(draft.checklist[0]?.id).not.toBe('1');
  });

  it('empties the card again and keeps a title that is already there', () => {
    const filled = applyCardTemplate({ ...EMPTY_DRAFT, dueDate: '2026-05-04' }, template);
    expect(applyCardTemplate(filled, undefined)).toEqual({
      ...EMPTY_DRAFT,
      title: 'Bug report',
      dueDate: '2026-05-04',
    });
  });

  it('belongs to a board and loses a deleted label', () => {
    const added = boardReducer(board, { type: 'addCardTemplate', template });
    const unlabelled = boardReducer(added, { type: 'deleteLabel', labelId: 'bug' });
    expect(unlabelled.cardTemplates[0]?.values.labelIds).toEqual([]);
    expect(boardSchema.safeParse(unlabelled).success).toBe(true);
    const deleted = boardReducer(added, { type: 'deleteCardTemplate', templateId: template.id });
    expect(deleted).toEqual(board);
    expect(boardReducer(board, { type: 'deleteCardTemplate', templateId: 'none' })).toBe(board);
  });
});

describe('board templates', () => {
  const saved = makeBoardTemplate(board);

  it('keeps columns and labels, but no cards', () => {
    const created = createBoardFromTemplate('Shop', saved);
    expect(created).toMatchObject({ name: 'Shop', key: 'SHO', nextNumber: 1, cards: {} });
    expect(created.labels).toEqual(board.labels);
    expect(created.columns.map(({ title, cardIds }) => [title, cardIds])).toEqual([
      ['todo', []],
      ['done', []],
    ]);
    expect(created.id).not.toBe(saved.id);
    expect(boardSchema.safeParse(created).success).toBe(true);
  });

  it('is saved next to the boards and can be deleted', () => {
    const workspace = createWorkspace(board);
    const added = workspaceReducer(workspace, { type: 'addTemplate', template: saved });
    expect(added.templates).toEqual([saved]);
    const remove = { type: 'deleteTemplate', templateId: saved.id } as const;
    expect(workspaceReducer(added, remove)).toEqual(workspace);
    expect(workspaceReducer(workspace, remove)).toBe(workspace);
  });
});
