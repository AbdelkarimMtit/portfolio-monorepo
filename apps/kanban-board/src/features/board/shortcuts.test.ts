import { expect, it } from 'vitest';
import { getShortcut, type KeyPress } from './shortcuts';

function press(key: string, modifiers: Partial<KeyPress> = {}): KeyPress {
  return { key, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, ...modifiers };
}

it.each([
  [press('ArrowUp'), { type: 'navigate', direction: 'up' }],
  [press('ArrowLeft', { shiftKey: true }), { type: 'move', direction: 'left' }],
  [press('L', { shiftKey: true }), { type: 'move', direction: 'right' }],
  [press('2'), { type: 'view', view: 'list' }],
  [press('Delete'), { type: 'delete' }],
  [press('z', { ctrlKey: true }), { type: 'undo' }],
  [press('Z', { metaKey: true, shiftKey: true }), { type: 'redo' }],
  [press('y', { ctrlKey: true }), { type: 'redo' }],
  [press('n', { ctrlKey: true }), null],
  [press('n', { altKey: true }), null],
  [press('q'), null],
])('reads %j', (key, shortcut) => {
  expect(getShortcut(key, true)).toEqual(shortcut);
});

it('keeps only arrows, Delete and Ctrl keys when single keys are off', () => {
  expect(getShortcut(press('x'), false)).toBeNull();
  expect(getShortcut(press('ArrowUp'), false)).not.toBeNull();
  expect(getShortcut(press('z', { ctrlKey: true }), false)).not.toBeNull();
});
