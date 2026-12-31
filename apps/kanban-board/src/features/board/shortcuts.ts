import type { Direction } from './model/navigation';
import type { ViewName } from './model/views';

export type Shortcut =
  | { type: 'navigate' | 'move'; direction: Direction }
  | { type: 'view'; view: ViewName }
  | { type: 'new' | 'archive' | 'delete' | 'undo' | 'redo' | 'find' | 'command' | 'help' };

export type KeyPress = Pick<KeyboardEvent, 'key' | 'shiftKey' | 'ctrlKey' | 'metaKey' | 'altKey'>;

const ARROWS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

const SINGLE_KEYS: Record<string, Shortcut> = {
  k: { type: 'navigate', direction: 'up' },
  j: { type: 'navigate', direction: 'down' },
  h: { type: 'navigate', direction: 'left' },
  l: { type: 'navigate', direction: 'right' },
  K: { type: 'move', direction: 'up' },
  J: { type: 'move', direction: 'down' },
  H: { type: 'move', direction: 'left' },
  L: { type: 'move', direction: 'right' },
  n: { type: 'new' },
  a: { type: 'archive' },
  x: { type: 'delete' },
  u: { type: 'undo' },
  r: { type: 'redo' },
  '1': { type: 'view', view: 'board' },
  '2': { type: 'view', view: 'list' },
  '3': { type: 'view', view: 'calendar' },
  '4': { type: 'view', view: 'metrics' },
  '/': { type: 'find' },
  ':': { type: 'command' },
  '?': { type: 'help' },
};

function getModifiedShortcut({ key, shiftKey }: KeyPress): Shortcut | null {
  const letter = key.toLowerCase();
  if (letter === 'k') return { type: 'command' };
  if (letter === 'z') return { type: shiftKey ? 'redo' : 'undo' };
  if (letter === 'y') return { type: 'redo' };
  return null;
}

/** What a key press means on the board. `singleKeys` is off for people who use speech input. */
export function getShortcut(press: KeyPress, singleKeys: boolean): Shortcut | null {
  if (press.altKey) return null;
  if (press.ctrlKey || press.metaKey) return getModifiedShortcut(press);

  const direction = ARROWS[press.key];
  if (direction) return { type: press.shiftKey ? 'move' : 'navigate', direction };
  if (press.key === 'Delete') return { type: 'delete' };
  return singleKeys ? (SINGLE_KEYS[press.key] ?? null) : null;
}
