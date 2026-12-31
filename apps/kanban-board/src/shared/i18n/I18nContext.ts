import { createContext, use } from 'react';
import { de } from './de';
import { en, type Messages } from './en';

export const LOCALES = ['en', 'de'] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', de: 'Deutsch' };
export const MESSAGES: Record<Locale, Messages> = { en, de };

export function isLocale(value: string): value is Locale {
  return Object.hasOwn(MESSAGES, value);
}

export const I18nContext = createContext<Locale>('en');

export function useLocale(): Locale {
  return use(I18nContext);
}

export function useMessages(): Messages {
  return MESSAGES[useLocale()];
}
