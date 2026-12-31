import type { Ref } from 'react';
import { FilterMenu, VIEW_NAMES, type Label, type ViewName } from '@/features/board';
import { useMessages } from '@/shared/i18n';
import { CONTROL_CLASS } from '@/shared/ui';

const BAR_BUTTON =
  'min-h-10 border-l border-rule px-3 whitespace-nowrap hover:bg-ink hover:text-ground aria-disabled:text-muted aria-disabled:hover:bg-transparent';

interface BoardBarProps {
  boards: { id: string; name: string }[];
  boardId: string;
  onChooseBoard: (boardId: string) => void;
  view: ViewName;
  onChooseView: (view: ViewName) => void;
  actions: { label: string; onClick: () => void; isDisabled?: boolean }[];
}

/** Which board, seen how, and what can be done with it. */
export function BoardBar({
  boards,
  boardId,
  onChooseBoard,
  view,
  onChooseView,
  actions,
}: BoardBarProps) {
  const messages = useMessages();
  return (
    <div className="flex flex-wrap items-center border-b border-rule max-sm:pt-1">
      <h1 className="px-3">{messages.appName}</h1>
      <select
        aria-label={messages.board}
        value={boardId}
        onChange={(event) => {
          onChooseBoard(event.target.value);
        }}
        className={`${CONTROL_CLASS} mr-2 w-auto min-w-40 flex-1 sm:max-w-48 sm:flex-none`}
      >
        {boards.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
      <div className="flex w-full overflow-x-auto xl:w-auto xl:flex-1">
        <div role="group" aria-label={messages.view} className="flex">
          {VIEW_NAMES.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === view}
              onClick={() => {
                onChooseView(name);
              }}
              className={`${BAR_BUTTON} aria-pressed:font-bold aria-pressed:underline aria-pressed:underline-offset-4`}
            >
              {messages.views[name]}
            </button>
          ))}
        </div>
        <div className="ml-auto flex">
          {actions.map(({ label, onClick, isDisabled = false }) => (
            <button
              key={label}
              type="button"
              onClick={onClick}
              // Stays focusable, so that undoing to the last step does not lose the focus.
              aria-disabled={isDisabled}
              className={BAR_BUTTON}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface FindBarProps {
  ref: Ref<HTMLInputElement>;
  query: string;
  labels: Label[];
  onQueryChange: (query: string) => void;
  onLeave: () => void;
}

export function FindBar({ ref, query, labels, onQueryChange, onLeave }: FindBarProps) {
  const messages = useMessages();
  return (
    <div className="flex items-center border-b border-rule">
      <label className="flex min-w-0 flex-1 items-center">
        <span className="pl-3 text-muted">{messages.find}</span>
        <input
          ref={ref}
          type="search"
          value={query}
          onChange={(event) => {
            onQueryChange(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Escape' && event.key !== 'Enter') return;
            // Otherwise the same key press would also open the card that gets the focus.
            event.preventDefault();
            if (event.key === 'Escape') onQueryChange('');
            onLeave();
          }}
          autoComplete="off"
          className="min-h-10 min-w-0 flex-1 bg-transparent px-2"
        />
      </label>
      <FilterMenu query={query} labels={labels} onChange={onQueryChange} />
    </div>
  );
}
