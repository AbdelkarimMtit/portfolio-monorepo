import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { board, card, cardsIn, makeStorage, openApp, status } from '@/test/app';
import { makeBoard } from '@/test/boards';
import { App } from './App';

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

it('manages boards, labels and the archive', async () => {
  const { user } = await openApp(board);
  await user.click(screen.getByRole('button', { name: 'New board' }));
  await user.type(await screen.findByLabelText('Name'), 'Website');
  await user.selectOptions(screen.getByLabelText('Start with'), 'Software project');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(cardsIn('In review')).toEqual([]);

  await user.selectOptions(screen.getByRole('combobox', { name: 'Board' }), 'Board');
  await user.click(card('Card a'));
  await user.click(await screen.findByRole('button', { name: 'Archive' }));
  await user.click(screen.getByRole('button', { name: 'Board settings' }));
  const settings = await screen.findByRole('dialog', { name: 'Board settings' });
  await user.click(within(settings).getByRole('button', { name: 'Restore Card a' }));
  await user.type(within(settings).getByLabelText('New label'), 'Idea{Enter}');
  await user.selectOptions(within(settings).getByLabelText('Colour, Idea'), 'Teal');
  await user.click(within(settings).getByRole('button', { name: 'Delete Bug' }));
  await user.clear(within(settings).getByLabelText('Name'));
  await user.type(within(settings).getByLabelText('Name'), 'Renamed{Enter}');
  await user.keyboard('{Escape}');
  expect(cardsIn('todo')).toEqual(['Card b', 'Card a']);
  expect(screen.getByRole('option', { name: 'Renamed' })).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Board settings' }));
  await user.click(await screen.findByRole('button', { name: 'Delete board' }));
  expect(cardsIn('Backlog')).toEqual([]);
  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(cardsIn('todo')).toEqual(['Card b', 'Card a']);
});

it('imports a board and refuses other files', async () => {
  const { user } = await openApp(board);
  const input = screen.getByLabelText('Import');
  await user.upload(input, new File(['{}'], 'x.json', { type: 'application/json' }));
  await waitFor(() => {
    expect(status()).toHaveTextContent('That file is not a board exported from here');
  });
  const file = JSON.stringify(makeBoard({ imported: ['z'] }));
  await user.upload(input, new File([file], 'b.json', { type: 'application/json' }));
  await waitFor(() => {
    expect(cardsIn('imported')).toEqual(['Card z']);
  });
});

it('invites to create a column on an empty board', async () => {
  const { user } = await openApp(makeBoard({}));
  await user.keyboard('n');
  expect(status()).toHaveTextContent('Create a column first');
  const main = within(screen.getByRole('main'));
  await user.click(main.getByRole('button', { name: 'New column' }));
  await user.type(await screen.findByLabelText('Title'), 'Ideas{Enter}');
  expect(cardsIn('Ideas')).toEqual([]);
});

it('says so when a change is not saved', async () => {
  const { user, save } = await openApp(board);
  save.mockRejectedValue(new Error('full'));
  card('Card a').focus();
  await user.keyboard('x');
  expect(await screen.findByText(/^Not saved/)).toBeInTheDocument();
});

it('offers a second try when the storage does not open', async () => {
  const user = userEvent.setup();
  const { storage } = makeStorage(board);
  const load = vi.fn(storage.load).mockRejectedValueOnce(new Error('blocked'));
  render(<App storage={{ ...storage, load }} />);
  await user.click(await screen.findByRole('button', { name: 'Try again' }));
  await screen.findByRole('region', { name: 'todo' });
});

it('starts again from unreadable data only when asked', async () => {
  const user = userEvent.setup();
  const { storage, save } = makeStorage(board);
  render(
    <App storage={{ ...storage, load: () => Promise.resolve({ status: 'invalid', stored: 1 }) }} />,
  );
  await screen.findByRole('button', { name: 'Download copy' });
  expect(save).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Start again' }));
  expect(await screen.findByRole('region', { name: 'In progress' })).toBeInTheDocument();
  expect(save).toHaveBeenCalledOnce();
});

it('leaves single keys alone when they are turned off', async () => {
  const { user } = await openApp(board);
  await user.keyboard('?');
  await user.click(await screen.findByLabelText('Single-letter keys'));
  await user.keyboard('{Escape}');
  card('Card a').focus();
  await user.keyboard('x');
  expect(cardsIn('todo')).toEqual(['Card a', 'Card b']);
});
