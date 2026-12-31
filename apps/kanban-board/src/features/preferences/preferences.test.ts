import { afterEach, expect, it, vi } from 'vitest';
import { detectLocale, loadPreferences, savePreferences } from './preferences';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

const DEFAULTS = { locale: 'de', theme: 'system', singleKeys: true };
const KEY = 'kanban-board:preferences';

it('picks the first language it speaks', () => {
  expect(detectLocale(['pt-BR', 'de-AT', 'en'])).toBe('de');
  expect(detectLocale(['pt-BR'])).toBe('en');
});

it('gives back what was saved', () => {
  savePreferences({ locale: 'en', theme: 'dark', singleKeys: false });
  expect(loadPreferences(['de'])).toEqual({ locale: 'en', theme: 'dark', singleKeys: false });
});

it('replaces only the damaged choices', () => {
  localStorage.setItem(KEY, '{"theme":"pink","singleKeys":false}');
  expect(loadPreferences(['de'])).toEqual({ ...DEFAULTS, singleKeys: false });
});

it.each(['null', 'no json'])('falls back when %j is stored', (stored) => {
  localStorage.setItem(KEY, stored);
  expect(loadPreferences(['de'])).toEqual(DEFAULTS);
});

it('works without storage', () => {
  const refuse = () => {
    throw new DOMException('blocked', 'SecurityError');
  };
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse);
  savePreferences({ locale: 'en', theme: 'dark', singleKeys: true });
  expect(loadPreferences(['de'])).toEqual(DEFAULTS);
});
