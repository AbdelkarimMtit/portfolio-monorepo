import { Dialog as Radix } from 'radix-ui';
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
        <Radix.Overlay className="fixed inset-0 z-40 bg-overlay" />
        <Radix.Content
          aria-describedby={undefined}
          className={`fixed inset-x-2 top-2 z-40 mx-auto max-h-[calc(100dvh-1rem)] overflow-y-auto border border-rule bg-raised sm:top-12 sm:max-h-[calc(100dvh-6rem)] ${size === 'wide' ? 'max-w-3xl' : 'max-w-xl'}`}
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
          <header className="flex items-center justify-between border-b border-rule py-2 pr-2 pl-4">
            <Radix.Title className="text-base font-bold">{title}</Radix.Title>
            <Radix.Close className="min-h-8 px-2 text-muted hover:bg-ink hover:text-ground">
              {messages.close} <kbd aria-hidden="true">Esc</kbd>
            </Radix.Close>
          </header>
          <div className="p-4">{children}</div>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
