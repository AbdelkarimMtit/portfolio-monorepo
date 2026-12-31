import { useCallback, useSyncExternalStore } from 'react';

const CHANGE_EVENT = 'queryparamchange';

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** Keeps a text in the address, so a reload or a shared link shows the same view. */
export function useQueryParam(name: string): [string, (value: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name) ?? '',
  );

  const setValue = useCallback(
    (next: string) => {
      const url = new URL(window.location.href);
      if (next) url.searchParams.set(name, next);
      else url.searchParams.delete(name);
      window.history.replaceState(window.history.state, '', url);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [name],
  );

  return [value, setValue];
}
