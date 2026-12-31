import {
  createBoard,
  createBoardFromTemplate,
  findChangedBoard,
  makeBoardTemplate,
  normalize,
  type Board,
  type BoardAction,
  type ColumnDraft,
  type TemplateName,
  type WorkspaceControls,
} from '@/features/board';
import { getExportFileName, parseBoardFile } from '@/features/transfer';
import { useMessages } from '@/shared/i18n';
import { toIsoDate } from '@/shared/lib/dates';
import { downloadJson } from '@/shared/lib/downloadJson';
import type { Notifier } from './useNotice';

interface Dependencies {
  controls: WorkspaceControls;
  board: Board;
  change: (...actions: BoardAction[]) => void;
  openBoard: (boardId: string) => void;
  notifier: Notifier;
}

/** What the user can do to boards and columns, and the way back. */
export function useBoardActions({ controls, board, change, openBoard, notifier }: Dependencies) {
  const messages = useMessages();
  const { workspace, previous, next } = controls;

  function addBoard(added: Board, text: string) {
    controls.apply({ type: 'addBoard', board: added });
    openBoard(added.id);
    notifier.tell(text);
  }

  /** Goes to a state of the past or future and shows the board that it changes. */
  function travel(target: typeof previous, go: () => void, done: string, nothing: string) {
    if (!target) {
      notifier.tell(nothing);
      return;
    }
    const changed = findChangedBoard(workspace, target);
    go();
    if (changed) openBoard(changed.id);
    notifier.tell(done);
  }

  return {
    undo: () => {
      travel(previous, controls.undo, messages.undone, messages.nothingToUndo);
    },
    redo: () => {
      travel(next, controls.redo, messages.redone, messages.nothingToRedo);
    },
    addColumn: (draft: ColumnDraft) => {
      change({ type: 'addColumn', columnId: crypto.randomUUID(), draft });
      notifier.tell(messages.created(draft.title));
    },
    updateColumn: (columnId: string, draft: ColumnDraft) => {
      change({ type: 'updateColumn', columnId, draft });
      notifier.tell(messages.saved(draft.title));
    },
    deleteColumn: (columnId: string, title: string) => {
      change({ type: 'deleteColumn', columnId });
      notifier.tell(messages.deleted(title));
    },
    createBoard: (name: string, template: TemplateName | Board) => {
      const created =
        typeof template === 'string'
          ? createBoard(name, messages.templates[template])
          : createBoardFromTemplate(name, template);
      addBoard(created, messages.created(name));
    },
    saveAsTemplate: () => {
      controls.apply({ type: 'addTemplate', template: makeBoardTemplate(board) });
    },
    deleteTemplate: (templateId: string) => {
      controls.apply({ type: 'deleteTemplate', templateId });
    },
    deleteBoard: () => {
      controls.apply({ type: 'deleteBoard', boardId: board.id });
      notifier.tell(messages.deleted(board.name));
    },
    /** Opens the board whose name starts with the text. */
    openBoardByName: (name: string) => {
      const found = workspace.boards.find((other) =>
        normalize(other.name).startsWith(normalize(name)),
      );
      if (found) openBoard(found.id);
      else notifier.warn(messages.unknownBoard(name));
    },
    exportBoard: () => {
      downloadJson(board, getExportFileName(board, toIsoDate(new Date())));
      notifier.tell(messages.exported);
    },
    importBoard: async (file: File) => {
      const imported = parseBoardFile(await file.text());
      if (imported) addBoard(imported, messages.imported);
      else notifier.warn(messages.importInvalid);
    },
  };
}

export type BoardActions = ReturnType<typeof useBoardActions>;
