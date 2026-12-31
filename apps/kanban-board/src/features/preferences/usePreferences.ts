import { useEffect, useState } from 'react';
import { loadPreferences, savePreferences, type Preferences } from './preferences';

export type ChangePreferences = (changes: Partial<Preferences>) => void;

export function usePreferences(): [Preferences, ChangePreferences] {
  const [preferences, setPreferences] = useState(() => loadPreferences(navigator.languages));

  useEffect(() => {
    document.documentElement.lang = preferences.locale;
    document.documentElement.dataset.theme = preferences.theme;
  }, [preferences.locale, preferences.theme]);

  function change(changes: Partial<Preferences>) {
    const next = { ...preferences, ...changes };
    setPreferences(next);
    savePreferences(next);
  }

  return [preferences, change];
}
