import { useEffect, useEffectEvent } from 'react';
import { getShortcut, type Shortcut } from '@/features/board';

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.matches('input, textarea, select');
}

/** Arrow keys belong to the board only when the focus is on a card or nowhere. */
function isOnBoard(target: EventTarget | null): boolean {
  return (
    target === document.body ||
    (target instanceof HTMLElement && target.dataset.cardId !== undefined)
  );
}

const BOARD_ONLY: Shortcut['type'][] = ['navigate', 'move', 'archive', 'delete'];

export function useShortcuts(
  { isEnabled, singleKeys }: { isEnabled: boolean; singleKeys: boolean },
  onShortcut: (shortcut: Shortcut) => void,
) {
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (!isEnabled || event.defaultPrevented || isTyping(event.target)) return;
    const shortcut = getShortcut(event, singleKeys);
    if (!shortcut) return;
    if (BOARD_ONLY.includes(shortcut.type) && !isOnBoard(event.target)) return;
    event.preventDefault();
    onShortcut(shortcut);
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      handleKey(event);
    };
    window.addEventListener('keydown', listener);
    return () => {
      window.removeEventListener('keydown', listener);
    };
  }, []);
}
