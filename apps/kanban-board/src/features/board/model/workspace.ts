import { z } from 'zod';
import { boardSchema, type Board } from './board';
import { boardReducer, type BoardAction } from './boardReducer';

export const workspaceSchema = z
  .object({ version: z.literal(1), boards: z.array(boardSchema).min(1) })
  .refine(
    ({ boards }) => new Set(boards.map((board) => board.id)).size === boards.length,
    'Two boards have the same id',
  );

/** Everything the app stores. There is always at least one board. */
export type Workspace = z.infer<typeof workspaceSchema>;

export type WorkspaceAction =
  | { type: 'changeBoard'; boardId: string; actions: BoardAction[] }
  | { type: 'addBoard'; board: Board }
  | { type: 'deleteBoard'; boardId: string };

export function createWorkspace(...boards: [Board, ...Board[]]): Workspace {
  return { version: 1, boards };
}

export function workspaceReducer(workspace: Workspace, action: WorkspaceAction): Workspace {
  switch (action.type) {
    case 'changeBoard':
      return changeBoard(workspace, action.boardId, action.actions);
    case 'addBoard':
      return { ...workspace, boards: [...workspace.boards, action.board] };
    case 'deleteBoard': {
      const boards = workspace.boards.filter((board) => board.id !== action.boardId);
      const isAllowed = boards.length > 0 && boards.length < workspace.boards.length;
      return isAllowed ? { ...workspace, boards } : workspace;
    }
  }
}

function changeBoard(workspace: Workspace, boardId: string, actions: BoardAction[]): Workspace {
  const board = workspace.boards.find(({ id }) => id === boardId);
  if (!board) return workspace;
  const changed = actions.reduce(boardReducer, board);
  if (changed === board) return workspace;
  return {
    ...workspace,
    boards: workspace.boards.map((other) => (other === board ? changed : other)),
  };
}

/** The board that differs between two states, so undo can show what it changed. */
export function findChangedBoard(before: Workspace, after: Workspace): Board | undefined {
  return after.boards.find((board) => !before.boards.includes(board));
}
