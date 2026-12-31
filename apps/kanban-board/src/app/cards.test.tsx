import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { board, card, cardsIn, openApp, status } from '@/test/app';
import { makeBoard, makeCard } from '@/test/boards';

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

it('moves, archives and deletes cards with the keyboard and undoes it', async () => {
  const { user, save } = await openApp(board);
  card('Card a').focus();
  await user.keyboard('{Shift>}{ArrowRight}{/Shift}');
  expect(cardsIn('doing')).toEqual(['Card a']);
  expect(card('Card a')).toHaveFocus();
  expect(status()).toHaveTextContent('Moved “Card a” to doing, 1 of 1');

  await user.keyboard('ha');
  expect(cardsIn('todo')).toEqual([]);
  expect(status()).toHaveTextContent('Archived “Card b”');

  await user.keyboard('uu');
  expect(cardsIn('todo')).toEqual(['Card a', 'Card b']);
  await user.keyboard('r');
  expect(cardsIn('doing')).toEqual(['Card a']);

  card('Card c').focus();
  await user.keyboard('{Delete}');
  expect(cardsIn('done')).toEqual([]);
  expect(save).toHaveBeenCalled();
});

it('writes a card with every detail', async () => {
  const { user } = await openApp(board);
  card('Card c').focus();
  await user.keyboard('n');
  const dialog = await screen.findByRole('dialog', { name: 'New card' });
  const field = (name: string) => within(dialog).getByLabelText(name);
  expect(field('Title')).toHaveFocus();
  expect(field('Column')).toHaveDisplayValue('done');

  await user.click(within(dialog).getByRole('button', { name: 'Save' }));
  expect(field('Title')).toHaveAccessibleDescription('Enter a title');

  await user.type(field('Title'), 'Report');
  await user.selectOptions(field('Column'), 'todo');
  await user.selectOptions(field('Priority'), 'Urgent');
  await user.type(field('Due date'), '2020-02-01');
  await user.click(field('Bug'));
  await user.type(field('New item'), 'One{Enter}Two{Enter}');
  await user.click(field('One'));
  await user.type(field('New comment'), 'Looks good{Enter}');
  await user.click(within(dialog).getByRole('button', { name: 'Save' }));

  expect(card('Report')).toHaveFocus();
  expect(card('Report')).toHaveTextContent(
    /ReportBugKAN-4Urgent.*overdue since .*2020.*1\/2 done.*1 comment/,
  );
});

it('saves an edit with a move as one step and lists it in the history', async () => {
  const { user } = await openApp(board);
  await user.click(card('Card a'));
  await user.type(await screen.findByLabelText('Title'), '!');
  await user.selectOptions(screen.getByLabelText('Column'), 'doing');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  await user.click(card('Card a!'));
  expect(await screen.findByText(/Moved from todo to doing/)).toBeInTheDocument();
  await user.keyboard('{Escape}u');
  expect(cardsIn('todo')).toEqual(['Card a', 'Card b']);
});

it('asks before it throws away changes', async () => {
  const { user } = await openApp(board);
  await user.click(card('Card a'));
  await user.type(await screen.findByLabelText('Title'), '!');
  await user.keyboard('{Escape}');
  expect(screen.getByRole('alert')).toHaveTextContent('You have changes that are not saved');
  await user.click(screen.getByRole('button', { name: 'Keep editing' }));
  expect(screen.getByLabelText('Title')).toHaveValue('Card a!');
  await user.keyboard('{Escape}{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  await waitFor(() => {
    expect(card('Card a')).toHaveFocus();
  });
});

it('warns when a column gets more cards than its limit', async () => {
  const { user } = await openApp(board);
  await user.click(screen.getByRole('button', { name: 'Edit column todo' }));
  const limit = await screen.findByLabelText('Card limit');
  await user.type(limit, '0{Enter}');
  expect(limit).toHaveAccessibleDescription('Enter a whole number from 1 to 99');
  await user.clear(limit);
  await user.type(limit, '2{Enter}');
  card('Card c').focus();
  await user.keyboard('{Shift>}{ArrowLeft}{ArrowLeft}{/Shift}');
  expect(status()).toHaveTextContent('todo is over its limit of 2');
  expect(screen.getByText('over the limit', { exact: false })).toBeInTheDocument();
});

it('filters with the menu and the field, and keeps the filter in the address', async () => {
  const urgent = makeCard('a', { priority: 'urgent' });
  const { user } = await openApp(makeBoard({ todo: ['a', 'b'] }, { cards: [urgent] }));
  await user.click(screen.getByRole('button', { name: 'Filter' }));
  await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Urgent' }));
  expect(screen.getByRole('menuitemcheckbox', { name: 'Urgent' })).toBeChecked();
  await user.keyboard('{Escape}');
  expect(cardsIn('todo')).toEqual(['Card a']);
  expect(window.location.search).toBe('?q=priority%3Aurgent');
  await user.type(screen.getByRole('searchbox', { name: 'Find' }), '{Escape}');
  expect(cardsIn('todo')).toEqual(['Card a', 'Card b']);
});

it('sorts the list and changes the status there', async () => {
  const { user } = await openApp(board);
  await user.keyboard('2');
  await user.click(screen.getByRole('button', { name: 'Title' }));
  expect(screen.getByRole('columnheader', { name: 'Title' })).toHaveAttribute('aria-sort');
  card('Card b').focus();
  await user.keyboard('{Shift>}{ArrowRight}{ArrowUp}{/Shift}');
  expect(screen.getByRole('row', { name: /Card b/ })).toHaveTextContent('doing');
});

it('moves a due date in the calendar, also into the next month', async () => {
  window.history.replaceState(null, '', '/?view=calendar&month=2026-05');
  const dated = makeCard('a', { dueDate: '2026-05-31' });
  const { user } = await openApp(makeBoard({ todo: ['a', 'b'] }, { cards: [dated] }));
  expect(screen.getByText('1 card has no due date')).toBeInTheDocument();
  card('Card a').focus();
  await user.keyboard('{Shift>}{ArrowDown}{/Shift}');
  expect(screen.getByRole('heading', { name: 'June 2026' })).toBeInTheDocument();
  expect(card('Card a')).toHaveFocus();

  await user.click(screen.getByRole('button', { name: 'Previous month' }));
  await user.click(screen.getByRole('button', { name: /due (20 May|May 20)/ }));
  expect(await screen.findByLabelText('Due date')).toHaveValue('2026-05-20');
});

it('runs commands and explains wrong ones', async () => {
  const other = makeBoard({ ideas: [] }, { id: 'other', name: 'Öffentlich' });
  const { user } = await openApp(board, other);
  const run = async (line: string) => {
    if (!screen.queryByRole('dialog')) await user.keyboard('{Control>}k{/Control}');
    const input = screen.getByRole('textbox', { name: 'What should happen?' });
    await user.clear(input);
    await user.type(input, `${line}{Enter}`);
  };
  await run('new Call');
  expect(card('Call')).toBeInTheDocument();
  await run('column Review');
  expect(cardsIn('Review')).toEqual([]);
  await run('jump');
  expect(screen.getByText('Unknown command: jump')).toBeInTheDocument();
  await run('view gantt');
  expect(screen.getByText('Usage: view board|list|calendar|metrics')).toBeInTheDocument();
  await run('find call');
  expect(cardsIn('todo')).toEqual(['CallKAN-4']);
  await run('board offen');
  expect(cardsIn('ideas')).toEqual([]);
  await run('undo');
  expect(screen.queryByRole('region', { name: 'Review' })).not.toBeInTheDocument();
  await run('board nowhere');
  expect(status()).toHaveTextContent('No board is called nowhere');
  await run('theme dark');
  expect(document.documentElement.dataset.theme).toBe('dark');
  await run('lang de');
  expect(screen.getByRole('button', { name: 'Neue Spalte' })).toBeInTheDocument();
});
