import { Search } from 'lucide-react';
import type { Ref } from 'react';
import { FilterMenu, LaneMenu, type LaneKey } from '@/features/board';
import { useMessages } from '@/shared/i18n';
import { CONTROL_CLASS } from '@/shared/ui';

interface FindBarProps {
  ref: Ref<HTMLInputElement>;
  query: string;
  onQueryChange: (query: string) => void;
  onLeave: () => void;
  laneKey: LaneKey | null;
  /** Missing where the view has no rows. */
  onLaneKeyChange: ((laneKey: LaneKey | null) => void) | undefined;
}

export function FindBar({
  ref,
  query,
  onQueryChange,
  onLeave,
  laneKey,
  onLaneKeyChange,
}: FindBarProps) {
  const messages = useMessages();
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 sm:justify-end">
      <div className="relative min-w-0 flex-1 sm:max-w-72">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted"
        />
        <input
          ref={ref}
          type="search"
          aria-label={messages.find}
          placeholder={messages.find}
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
          className={`${CONTROL_CLASS} pl-8.5 placeholder:text-muted`}
        />
      </div>
      <FilterMenu query={query} onChange={onQueryChange} />
      {onLaneKeyChange && <LaneMenu laneKey={laneKey} onChange={onLaneKeyChange} />}
    </div>
  );
}
