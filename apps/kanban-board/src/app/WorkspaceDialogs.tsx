import {
  BoardSettingsDialog,
  CardDialog,
  ColumnDialog,
  EMPTY_DRAFT,
  findColumnOfCard,
  NewBoardDialog,
  type Board,
  type BoardAction,
  type CardDraft,
} from '@/features/board';
import { CommandDialog, type Command } from '@/features/command-line';
import type { ChangePreferences, Preferences } from '@/features/preferences';
import { HelpDialog } from './HelpDialog';
import type { BoardActions } from './useBoardActions';
import type { CardActions } from './useCardActions';

export type OpenDialog =
  | { type: 'newCard'; columnId: string; values: Partial<CardDraft> }
  | { type: 'editCard'; cardId: string }
  | { type: 'newColumn' }
  | { type: 'editColumn'; columnId: string }
  | { type: 'newBoard' }
  | { type: 'boardSettings' }
  | { type: 'command' }
  | { type: 'help' };

interface WorkspaceDialogsProps {
  open: OpenDialog | null;
  board: Board;
  isLastBoard: boolean;
  templates: Board[];
  change: (...actions: BoardAction[]) => void;
  cardActions: CardActions;
  boardActions: BoardActions;
  preferences: Preferences;
  onChangePreferences: ChangePreferences;
  onImport: () => void;
  onCommand: (command: Command) => void;
  onClose: () => void;
}

type PartProps<Type extends OpenDialog['type']> = WorkspaceDialogsProps & {
  open: Extract<OpenDialog, { type: Type }>;
};

export function WorkspaceDialogs({ open, ...props }: WorkspaceDialogsProps) {
  const { board, boardActions, onClose } = props;
  switch (open?.type) {
    case undefined:
      return null;
    case 'newCard':
    case 'editCard':
      return <CardPart {...props} open={open} />;
    case 'newColumn':
    case 'editColumn':
      return <ColumnPart {...props} open={open} />;
    case 'newBoard':
      return (
        <NewBoardDialog
          templates={props.templates}
          onDeleteTemplate={boardActions.deleteTemplate}
          onCreate={(name, template) => {
            boardActions.createBoard(name, template);
            onClose();
          }}
          onClose={onClose}
        />
      );
    case 'boardSettings':
      return <SettingsPart key={board.id} {...props} open={open} />;
    case 'command':
      return <CommandDialog onCommand={props.onCommand} onClose={onClose} />;
    case 'help':
      return (
        <HelpDialog
          preferences={props.preferences}
          onChange={props.onChangePreferences}
          onClose={onClose}
        />
      );
  }
}

function CardPart({
  open,
  board,
  change,
  cardActions,
  onClose,
}: PartProps<'newCard' | 'editCard'>) {
  const card = open.type === 'editCard' ? board.cards[open.cardId] : undefined;
  const columnId =
    open.type === 'newCard' ? open.columnId : findColumnOfCard(board, open.cardId)?.id;
  // Another tab may have removed what this dialog was about.
  if (columnId === undefined) return null;
  return (
    <CardDialog
      card={card ?? null}
      initialDraft={{ ...EMPTY_DRAFT, ...(open.type === 'newCard' && open.values) }}
      initialColumnId={columnId}
      onSave={(draft, chosenColumnId) => {
        if (card) cardActions.saveCard(card, draft, chosenColumnId);
        else cardActions.addCard(draft, chosenColumnId);
        onClose();
      }}
      onSaveTemplate={(template) => {
        change({ type: 'addCardTemplate', template });
      }}
      onArchive={() => {
        if (card) cardActions.archiveCard(card.id);
        onClose();
      }}
      onDelete={() => {
        if (card) cardActions.deleteCard(card.id);
        onClose();
      }}
      onClose={onClose}
    />
  );
}

function ColumnPart({
  open,
  board,
  change,
  boardActions,
  onClose,
}: PartProps<'newColumn' | 'editColumn'>) {
  const column =
    open.type === 'editColumn' ? board.columns.find(({ id }) => id === open.columnId) : undefined;
  return (
    <ColumnDialog
      column={column ?? null}
      onSave={(draft) => {
        if (column) boardActions.updateColumn(column.id, draft);
        else boardActions.addColumn(draft);
        onClose();
      }}
      onShift={(offset) => {
        if (column) change({ type: 'shiftColumn', columnId: column.id, offset });
      }}
      onDelete={() => {
        if (column) boardActions.deleteColumn(column.id, column.title);
        onClose();
      }}
      onClose={onClose}
    />
  );
}

function SettingsPart({
  isLastBoard,
  change,
  cardActions,
  boardActions,
  onImport,
  onClose,
}: PartProps<'boardSettings'>) {
  return (
    <BoardSettingsDialog
      isLastBoard={isLastBoard}
      onRename={(name) => {
        change({ type: 'renameBoard', name });
      }}
      onSaveLabel={(label) => {
        change({ type: 'saveLabel', label });
      }}
      onDeleteLabel={(labelId) => {
        change({ type: 'deleteLabel', labelId });
      }}
      onSavePerson={(person) => {
        change({ type: 'savePerson', person });
      }}
      onDeletePerson={(personId) => {
        change({ type: 'deletePerson', personId });
      }}
      onDeleteCardTemplate={(templateId) => {
        change({ type: 'deleteCardTemplate', templateId });
      }}
      onSaveAsTemplate={boardActions.saveAsTemplate}
      onRestoreCard={cardActions.restoreCard}
      onDeleteCard={(cardId) => {
        change({ type: 'deleteCard', cardId });
      }}
      onExport={boardActions.exportBoard}
      onImport={() => {
        onClose();
        onImport();
      }}
      onDelete={() => {
        boardActions.deleteBoard();
        onClose();
      }}
      onClose={onClose}
    />
  );
}
