import { lazy, Suspense } from 'react';
import { useMessages } from '@/shared/i18n';
import { Button } from '@/shared/ui';

// Most people never see an empty board, so its drawing is not part of the first download.
const Drawing = lazy(() => import('./Drawing'));

export function EmptyBoard({ onAddColumn }: { onAddColumn: () => void }) {
  const messages = useMessages();
  return (
    <div className="grid flex-1 place-content-center gap-4 p-4">
      <div
        aria-hidden="true"
        className="overflow-hidden rounded-2xl bg-tray p-6 font-mono leading-none text-accent"
      >
        <Suspense>
          <Drawing />
        </Suspense>
      </div>
      <div>
        <h2 className="text-lg">{messages.emptyBoard}</h2>
        <p className="text-muted">{messages.emptyBoardHint}</p>
      </div>
      <Button tone="primary" className="justify-self-start" onClick={onAddColumn}>
        {messages.newColumn}
      </Button>
    </div>
  );
}
