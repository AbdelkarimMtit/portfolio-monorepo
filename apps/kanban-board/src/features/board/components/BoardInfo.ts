import { createContext, use } from 'react';
import type { Board } from '../model/board';

interface BoardInfoValue {
  board: Board;
  /** The current day as `YYYY-MM-DD`. */
  today: string;
}

/** What every card needs to know about its surroundings. */
export const BoardInfo = createContext<BoardInfoValue | null>(null);

export function useBoardInfo(): BoardInfoValue {
  const value = use(BoardInfo);
  if (!value) throw new Error('This component needs a BoardInfo around it');
  return value;
}
