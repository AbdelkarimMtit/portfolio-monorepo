import { useState } from 'react';

export interface Notice {
  text: string;
  isError: boolean;
}

export interface Notifier {
  tell: (text: string) => void;
  warn: (text: string) => void;
}

/** The last thing the app has to say, shown in the bar at the bottom. */
export function useNotice(): { notice: Notice; notifier: Notifier } {
  const [notice, setNotice] = useState<Notice>({ text: '', isError: false });
  return {
    notice,
    notifier: {
      tell: (text) => {
        setNotice({ text, isError: false });
      },
      warn: (text) => {
        setNotice({ text, isError: true });
      },
    },
  };
}
