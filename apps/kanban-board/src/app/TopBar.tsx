import {
  CalendarDays,
  ChartColumn,
  Columns3,
  Keyboard,
  List,
  Plus,
  Redo2,
  Settings2,
  SquareKanban,
  Terminal,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { VIEW_NAMES, type Board, type ViewName } from '@/features/board';
import { useMessages } from '@/shared/i18n';
import { Button, CONTROL_CLASS, IconButton } from '@/shared/ui';
import { BrandMark } from './BrandMark';
import { MoreMenu } from './MoreMenu';

const VIEW_ICONS: Record<ViewName, LucideIcon> = {
  board: SquareKanban,
  list: List,
  calendar: CalendarDays,
  metrics: ChartColumn,
};

export interface TopBarActions {
  undo: () => void;
  redo: () => void;
  addCard: () => void;
  addColumn: () => void;
  addBoard: () => void;
  openSettings: () => void;
  openCommands: () => void;
  openHelp: () => void;
}

interface TopBarProps {
  boards: Board[];
  board: Board;
  onChooseBoard: (boardId: string) => void;
  view: ViewName;
  onChooseView: (view: ViewName) => void;
  canUndo: boolean;
  canRedo: boolean;
  actions: TopBarActions;
  /** The search, next to the views. */
  children: ReactNode;
}

/** Which board, seen how, and what can be done with it. */
export function TopBar({
  boards,
  board,
  onChooseBoard,
  view,
  onChooseView,
  canUndo,
  canRedo,
  actions,
  children,
}: TopBarProps) {
  const messages = useMessages();
  return (
    <header className="grid gap-3 px-3 pt-3 pb-3 sm:px-5 lg:pt-4">
      <div className="flex items-center gap-1">
        <h1 className="min-w-0 flex-1 truncate text-xl max-lg:sr-only">{board.name}</h1>
        <div className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">
          <BrandMark />
          <select
            aria-label={messages.board}
            value={board.id}
            onChange={(event) => {
              onChooseBoard(event.target.value);
            }}
            className={`${CONTROL_CLASS} max-w-72 truncate font-semibold`}
          >
            {boards.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>
        {/* Both stay focusable, so that undoing to the last step does not lose the focus. */}
        <IconButton
          icon={Undo2}
          label={messages.undo}
          aria-disabled={!canUndo}
          onClick={actions.undo}
        />
        <IconButton
          icon={Redo2}
          label={messages.redo}
          aria-disabled={!canRedo}
          onClick={actions.redo}
        />
        <IconButton
          icon={Settings2}
          label={messages.boardSettings}
          onClick={actions.openSettings}
          className="max-sm:hidden"
        />
        <MoreMenu
          actions={[
            { icon: Settings2, label: messages.boardSettings, onClick: actions.openSettings },
            { icon: Columns3, label: messages.newColumn, onClick: actions.addColumn },
            { icon: Plus, label: messages.newBoard, onClick: actions.addBoard },
            { icon: Terminal, label: messages.command, onClick: actions.openCommands },
            { icon: Keyboard, label: messages.help, onClick: actions.openHelp },
          ]}
        />
        <Button
          tone="primary"
          onClick={actions.addCard}
          className="ml-1 max-sm:size-9 max-sm:px-0!"
        >
          <Plus aria-hidden="true" className="size-4 shrink-0" />
          <span className="max-sm:sr-only">{messages.newCard}</span>
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label={messages.view}
          className="flex rounded-xl bg-hover p-1 max-sm:w-full"
        >
          {VIEW_NAMES.map((name) => {
            const Icon = VIEW_ICONS[name];
            return (
              <button
                key={name}
                type="button"
                aria-pressed={name === view}
                onClick={() => {
                  onChooseView(name);
                }}
                className="flex min-h-8 flex-1 items-center justify-center gap-1.5 rounded-lg px-1.5 sm:px-3 font-medium text-muted hover:text-ink aria-pressed:bg-raised aria-pressed:text-ink aria-pressed:shadow-card"
              >
                <Icon aria-hidden="true" className="size-4 max-sm:hidden" />
                {messages.views[name]}
              </button>
            );
          })}
        </div>
        {children}
      </div>
    </header>
  );
}
