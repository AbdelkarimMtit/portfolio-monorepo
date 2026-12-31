import { z } from 'zod';
import { isLocale, LOCALES, type Locale } from '@/shared/i18n';

export const THEMES = ['system', 'dark', 'light'] as const;
export type Theme = (typeof THEMES)[number];

export interface Preferences {
  locale: Locale;
  theme: Theme;
  /** Whether keys such as `n` and `x` work without a modifier. */
  singleKeys: boolean;
}

const STORAGE_KEY = 'kanban-board:preferences';

export function isTheme(value: string): value is Theme {
  return THEMES.some((theme) => theme === value);
}

export function detectLocale(languages: readonly string[]): Locale {
  return languages.map((language) => language.slice(0, 2)).find(isLocale) ?? 'en';
}

function readStored(): unknown {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

/** Reads the saved choices. A missing or damaged one falls back to its default, the rest stay. */
export function loadPreferences(languages: readonly string[]): Preferences {
  const schema = z
    .object({
      locale: z.enum(LOCALES).catch(detectLocale(languages)),
      theme: z.enum(THEMES).catch('system'),
      singleKeys: z.boolean().catch(true),
    })
    .catch({ locale: detectLocale(languages), theme: 'system', singleKeys: true });
  return schema.parse(readStored());
}

export function savePreferences(preferences: Preferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Blocked storage only means the choice is not remembered next time.
  }
}
