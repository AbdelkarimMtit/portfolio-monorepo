import { Dialog as Radix } from 'radix-ui';
import { X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useMessages } from '@/shared/i18n';

interface DialogProps {
  title: string;
  size?: 'normal' | 'wide';
  onClose: () => void;
  children: ReactNode;
}

export function Dialog({ title, size = 'normal', onClose, children }: DialogProps) {
  const messages = useMessages();
  const [opener] = useState(() => document.activeElement);
  return (
    <Radix.Root
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-40 bg-overlay motion-safe:animate-appear" />
        <Radix.Content
          aria-describedby={undefined}
          className={`fixed inset-x-0 bottom-0 z-40 mx-auto flex max-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden rounded-t-2xl bg-raised shadow-float outline-none motion-safe:animate-rise sm:top-[8dvh] sm:bottom-auto sm:max-h-[84dvh] sm:rounded-2xl ${size === 'wide' ? 'max-w-4xl' : 'max-w-lg'}`}
          onOpenAutoFocus={(event) => {
            // The first field is a better start than the close button.
            const { currentTarget } = event;
            if (!(currentTarget instanceof HTMLElement)) return;
            const field = currentTarget.querySelector<HTMLElement>('input, select');
            if (!field) return;
            event.preventDefault();
            field.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            // Whoever closed the dialog may already have placed the focus. Do not take it back.
            const isPlaced = document.activeElement !== document.body;
            if (!isPlaced && opener instanceof HTMLElement) opener.focus();
          }}
        >
          <header className="flex shrink-0 items-center justify-between py-3 pr-3 pl-5">
            <Radix.Title className="text-base font-semibold">{title}</Radix.Title>
            <Radix.Close
              aria-label={messages.close}
              title={messages.close}
              className="grid size-9 place-content-center rounded-lg text-muted hover:bg-hover hover:text-ink"
            >
              <X aria-hidden="true" className="size-4.5" />
            </Radix.Close>
          </header>
          <div className="overflow-y-auto px-5 pt-1 pb-5">{children}</div>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
