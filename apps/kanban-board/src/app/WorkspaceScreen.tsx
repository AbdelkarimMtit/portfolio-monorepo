import { useRef, useState } from 'react';
import {
  BoardInfo,
  useCursor,
  type BoardAction,
  type Shortcut,
  type WorkspaceControls,
} from '@/features/board';
import type { Command } from '@/features/command-line';
import type { ChangePreferences, Preferences } from '@/features/preferences';
import { useMessages } from '@/shared/i18n';
import { ActiveView } from './ActiveView';
import { FindBar } from './FindBar';
import { Sidebar } from './Sidebar';
import { Toast } from './Toast';
import { TopBar, type TopBarActions } from './TopBar';
import { useBoardActions } from './useBoardActions';
import { useCardActions } from './useCardActions';
import { useKeyboardMoves } from './useKeyboardMoves';
import { useNotice } from './useNotice';
import { useShortcuts } from './useShortcuts';
import { useViewState } from './useViewState';
import { WorkspaceDialogs, type OpenDialog } from './WorkspaceDialogs';

interface WorkspaceScreenProps {
  controls: WorkspaceControls;
  saveFailed: boolean;
  preferences: Preferences;
  onChangePreferences: ChangePreferences;
}

/** Connects the ways to give an order (keys, commands, buttons) with what they do. */
export function WorkspaceScreen({
  controls,
  saveFailed,
  preferences,
  onChangePreferences,
}: WorkspaceScreenProps) {
  const messages = useMessages();
  const { workspace, previous, next } = controls;
  const state = useViewState(workspace.boards);
  const { board, cursorColumns } = state;
  const { notice, notifier } = useNotice();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const findRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const change = (...actions: BoardAction[]) => {
    controls.apply({ type: 'changeBoard', boardId: board.id, actions });
  };
  const cursor = useCursor(cursorColumns.flatMap(({ cards }) => cards.map(({ id }) => id)));
  const cardActions = useCardActions({ board, change, cursorColumns, cursor, notifier });
  const boardActions = useBoardActions({
    controls,
    board,
    change,
    openBoard: state.openBoard,
    notifier,
  });
  const moves = useKeyboardMoves(state, cursor, cardActions);

  function openNewCard() {
    const columnId = cardActions.getNewCardColumnId();
    if (columnId === null) notifier.warn(messages.needsColumn);
    else setDialog({ type: 'newCard', columnId, values: {} });
  }

  function chooseFile() {
    fileRef.current?.click();
  }

  function runShortcut(shortcut: Shortcut) {
    switch (shortcut.type) {
      case 'navigate':
      case 'move':
        moves[shortcut.type](shortcut.direction);
        break;
      case 'archive':
        if (cursor.cardId !== null) cardActions.archiveCard(cursor.cardId);
        break;
      case 'delete':
        if (cursor.cardId !== null) cardActions.deleteCard(cursor.cardId);
        break;
      case 'new':
        openNewCard();
        break;
      case 'view':
        state.setView(shortcut.view);
        // The cards are at the end of the metrics, and the focus would scroll past the numbers.
        if (shortcut.view !== 'metrics') cursor.focus();
        break;
      case 'find':
        findRef.current?.focus();
        break;
      case 'command':
        setDialog({ type: 'command' });
        break;
      case 'help':
        setDialog({ type: 'help' });
        break;
      case 'undo':
      case 'redo':
        boardActions[shortcut.type]();
        cursor.focus();
    }
  }

  function runCommand(command: Command) {
    setDialog(null);
    switch (command.name) {
      case 'new':
        cardActions.addCardWithTitle(command.title);
        break;
      case 'column':
        boardActions.addColumn({ title: command.title, limit: null, isDone: false });
        break;
      case 'board':
        boardActions.openBoardByName(command.title);
        break;
      case 'view':
        state.setView(command.view);
        break;
      case 'rows':
        state.setView('board');
        state.setLaneKey(command.laneKey);
        break;
      case 'find':
        state.setQuery(command.text);
        break;
      case 'lang':
        onChangePreferences({ locale: command.locale });
        break;
      case 'theme':
        onChangePreferences({ theme: command.theme });
        break;
      case 'export':
        boardActions.exportBoard();
        break;
      case 'import':
        chooseFile();
        break;
      case 'help':
        setDialog({ type: 'help' });
        break;
      case 'undo':
      case 'redo':
        boardActions[command.name]();
    }
  }

  useShortcuts({ isEnabled: dialog === null, singleKeys: preferences.singleKeys }, runShortcut);

  const shownNotice = saveFailed ? { text: messages.saveError, isError: true } : notice;
  const opens = (next: OpenDialog) => () => {
    setDialog(next);
  };
  const actions: TopBarActions = {
    undo: boardActions.undo,
    redo: boardActions.redo,
    addCard: openNewCard,
    addColumn: opens({ type: 'newColumn' }),
    addBoard: opens({ type: 'newBoard' }),
    openSettings: opens({ type: 'boardSettings' }),
    openCommands: opens({ type: 'command' }),
    openHelp: opens({ type: 'help' }),
  };

  return (
    <BoardInfo value={{ board, today: state.today }}>
      <div className="flex h-dvh">
        <Sidebar
          boards={workspace.boards}
          boardId={board.id}
          onChooseBoard={state.openBoard}
          onAddBoard={actions.addBoard}
          onOpenCommands={actions.openCommands}
          onOpenHelp={actions.openHelp}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            boards={workspace.boards}
            board={board}
            onChooseBoard={state.openBoard}
            view={state.view}
            onChooseView={state.setView}
            canUndo={previous !== null}
            canRedo={next !== null}
            actions={actions}
          >
            <FindBar
              ref={findRef}
              query={state.query}
              onQueryChange={state.setQuery}
              onLeave={() => {
                cursor.focus();
              }}
              laneKey={state.laneKey}
              onLaneKeyChange={state.view === 'board' ? state.setLaneKey : undefined}
            />
          </TopBar>
          <main className="flex min-h-0 flex-1 flex-col">
            <ActiveView
              state={state}
              cursor={cursor}
              cardActions={cardActions}
              onOpen={setDialog}
            />
          </main>
        </div>
        <Toast notice={shownNotice} />
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          aria-label={messages.importBoard}
          className="hidden"
          onChange={({ target }) => {
            const [file] = target.files ?? [];
            if (file) void boardActions.importBoard(file);
            target.value = '';
          }}
        />
        <WorkspaceDialogs
          open={dialog}
          board={board}
          templates={workspace.templates}
          isLastBoard={workspace.boards.length === 1}
          change={change}
          cardActions={cardActions}
          boardActions={boardActions}
          preferences={preferences}
          onChangePreferences={onChangePreferences}
          onImport={chooseFile}
          onCommand={runCommand}
          onClose={() => {
            setDialog(null);
          }}
        />
      </div>
    </BoardInfo>
  );
}
