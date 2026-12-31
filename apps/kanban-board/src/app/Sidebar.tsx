import { Keyboard, Plus, Terminal, type LucideIcon } from 'lucide-react';
import type { Board } from '@/features/board';
import { useMessages } from '@/shared/i18n';
import { BrandMark } from './BrandMark';

const ITEM_CLASS =
  'flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left font-medium text-muted hover:bg-hover hover:text-ink';

interface SidebarProps {
  boards: Board[];
  boardId: string;
  onChooseBoard: (boardId: string) => void;
  onAddBoard: () => void;
  onOpenCommands: () => void;
  onOpenHelp: () => void;
}

function countOpenCards({ columns }: Board): number {
  return columns
    .filter(({ isDone }) => !isDone)
    .reduce((sum, { cardIds }) => sum + cardIds.length, 0);
}

/** All boards at a glance on a wide screen. A narrow one has a select in the top bar instead. */
export function Sidebar({
  boards,
  boardId,
  onChooseBoard,
  onAddBoard,
  onOpenCommands,
  onOpenHelp,
}: SidebarProps) {
  const messages = useMessages();
  return (
    <aside className="hidden w-60 shrink-0 flex-col gap-6 border-r border-rule bg-tray p-3 lg:flex">
      <p className="flex items-center gap-2.5 px-1.5 pt-1.5 text-base font-semibold">
        <BrandMark />
        {messages.appName}
      </p>
      <nav aria-label={messages.boards} className="min-h-0 flex-1 overflow-y-auto">
        <h2 className="px-2.5 pb-1.5 text-xs text-muted">{messages.boards}</h2>
        <ul className="grid gap-0.5">
          {boards.map((board) => (
            <li key={board.id}>
              <button
                type="button"
                aria-current={board.id === boardId ? 'page' : undefined}
                onClick={() => {
                  onChooseBoard(board.id);
                }}
                className={`${ITEM_CLASS} aria-[current=page]:bg-raised aria-[current=page]:text-ink aria-[current=page]:shadow-card`}
              >
                <span className="min-w-0 flex-1 truncate">{board.name}</span>
                <span aria-hidden="true" className="text-xs">
                  {countOpenCards(board)}
                </span>
              </button>
            </li>
          ))}
          <li>
            <SidebarButton icon={Plus} label={messages.newBoard} onClick={onAddBoard} />
          </li>
        </ul>
      </nav>
      <div className="grid gap-0.5">
        <SidebarButton icon={Terminal} label={messages.command} hint=":" onClick={onOpenCommands} />
        <SidebarButton icon={Keyboard} label={messages.help} hint="?" onClick={onOpenHelp} />
      </div>
    </aside>
  );
}

interface SidebarButtonProps {
  icon: LucideIcon;
  label: string;
  /** The key that does the same. */
  hint?: string;
  onClick: () => void;
}

function SidebarButton({ icon: Icon, label, hint, onClick }: SidebarButtonProps) {
  return (
    <button type="button" onClick={onClick} className={ITEM_CLASS}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {hint && (
        <kbd aria-hidden="true" className="rounded border border-rule bg-raised px-1.5 text-xs">
          {hint}
        </kbd>
      )}
    </button>
  );
}
