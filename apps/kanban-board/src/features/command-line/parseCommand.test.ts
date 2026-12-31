import { expect, it } from 'vitest';
import { COMMAND_SUGGESTIONS, parseCommand } from './parseCommand';

it.each([
  ['new Write the report', { name: 'new', title: 'Write the report' }],
  [': COLUMN  Review ', { name: 'column', title: 'Review' }],
  ['board Website', { name: 'board', title: 'Website' }],
  ['view list', { name: 'view', view: 'list' }],
  ['find due:week', { name: 'find', text: 'due:week' }],
  ['find', { name: 'find', text: '' }],
  ['lang de', { name: 'lang', locale: 'de' }],
  ['theme dark', { name: 'theme', theme: 'dark' }],
  ['undo', { name: 'undo' }],
])('reads %s', (line, command) => {
  expect(parseCommand(line)).toEqual({ ok: true, command });
});

it.each([
  ['new', 'new <title>'],
  ['view gantt', 'view board|list|calendar'],
  ['lang fr', 'lang en|de'],
  ['theme pink', 'theme system|dark|light'],
])('explains %s', (line, usage) => {
  expect(parseCommand(line)).toEqual({ ok: false, reason: 'usage', usage });
});

it('names an unknown command, also one that every object has', () => {
  expect(parseCommand('toString now')).toEqual({ ok: false, reason: 'unknown', name: 'toString' });
});

it('suggests lines that differ and start with a real command', () => {
  expect(COMMAND_SUGGESTIONS).toContain('view list');
  expect(new Set(COMMAND_SUGGESTIONS).size).toBe(COMMAND_SUGGESTIONS.length);
  const unknown = COMMAND_SUGGESTIONS.map(parseCommand).filter(
    (parsed) => !parsed.ok && parsed.reason === 'unknown',
  );
  expect(unknown).toEqual([]);
});
