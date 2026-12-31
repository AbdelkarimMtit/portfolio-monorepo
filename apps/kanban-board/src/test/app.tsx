import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { App } from '@/app/App';
import { createWorkspace, type Board, type WorkspaceStorage } from '@/features/board';
import { makeBoard } from './boards';

export const board = makeBoard(
  { todo: ['a', 'b'], doing: [], done: ['c'] },
  { labels: [{ id: 'bug', name: 'Bug', tone: 'red' }] },
);

export function makeStorage(...boards: [Board, ...Board[]]) {
  const save = vi.fn<WorkspaceStorage['save']>(() => Promise.resolve());
  const storage: WorkspaceStorage = {
    load: () => Promise.resolve({ status: 'found', workspace: createWorkspace(...boards) }),
    save,
    onOtherTabSave: () => () => undefined,
  };
  return { storage, save };
}

export async function openApp(...boards: [Board, ...Board[]]) {
  const user = userEvent.setup();
  const { storage, save } = makeStorage(...boards);
  render(<App storage={storage} />);
  await screen.findByRole('heading', { name: 'Kanban' });
  return { user, save };
}

/** The cards of one column, by title. */
export function cardsIn(column: string): (string | undefined)[] {
  const region = screen.getByRole('region', { name: column });
  return within(region)
    .queryAllByRole('listitem')
    .map((item) => /^Card \w/.exec(item.textContent)?.[0] ?? item.textContent);
}

export const card = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) });
export const status = () => within(screen.getByRole('contentinfo')).getByRole('status');
