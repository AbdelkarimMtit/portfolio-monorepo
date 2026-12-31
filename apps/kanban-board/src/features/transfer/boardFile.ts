import { boardSchema, type Board } from '@/features/board';

export function getExportFileName(board: Pick<Board, 'key'>, day: string): string {
  return `${board.key.toLowerCase()}-${day}.json`;
}

/** Reads an exported board, or null when the text is anything else. The copy gets its own id. */
export function parseBoardFile(text: string): Board | null {
  try {
    const { data } = boardSchema.safeParse(JSON.parse(text));
    return data ? { ...data, id: crypto.randomUUID() } : null;
  } catch {
    return null;
  }
}
