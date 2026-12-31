import { expect, it } from 'vitest';
import { makeBoard } from '@/test/boards';
import { getExportFileName, parseBoardFile } from './boardFile';

const board = makeBoard({ todo: ['a'] });

it('names the file after the board and the day', () => {
  expect(getExportFileName(board, '2026-05-04')).toBe('kan-2026-05-04.json');
});

it('reads an exported board as a copy with an id of its own', () => {
  const copy = parseBoardFile(JSON.stringify(board));
  expect(copy).toEqual({ ...board, id: copy?.id });
  expect(copy?.id).not.toBe(board.id);
});

it.each(['', 'no json', '{}', '{"columns": 3}'])('refuses %j', (text) => {
  expect(parseBoardFile(text)).toBeNull();
});
