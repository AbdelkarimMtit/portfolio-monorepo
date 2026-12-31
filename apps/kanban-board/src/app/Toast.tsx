import { CircleAlert, CircleCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Notice } from './useNotice';

const SHOWN_FOR_MS = 5000;

/** The last thing the app has to say. A message goes after a while, a problem stays. */
export function Toast({ notice }: { notice: Notice }) {
  const [hidden, setHidden] = useState<Notice | null>(null);

  useEffect(() => {
    if (notice.isError || !notice.text) return;
    const timer = setTimeout(() => {
      setHidden(notice);
    }, SHOWN_FOR_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [notice]);

  const isVisible = notice.text !== '' && hidden !== notice;
  const Icon = notice.isError ? CircleAlert : CircleCheck;
  return (
    <footer className="pointer-events-none fixed inset-x-3 bottom-4 z-30 flex justify-center">
      <p
        role="status"
        className={
          isVisible
            ? 'flex max-w-lg items-center gap-2.5 rounded-xl bg-ink px-4 py-2.5 font-medium text-ground shadow-float motion-safe:animate-rise'
            : ''
        }
      >
        {isVisible && (
          <>
            <Icon aria-hidden="true" className="size-4.5 shrink-0" />
            <span className="min-w-0 break-words">{notice.text}</span>
          </>
        )}
      </p>
    </footer>
  );
}
