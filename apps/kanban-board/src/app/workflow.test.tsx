import { screen, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { board, card, cardsIn, openApp, status } from '@/test/app';

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

const save = () => screen.getByRole('button', { name: 'Save' });

it('blocks a card with another one and warns when it is finished too early', async () => {
  const { user } = await openApp(board);
  await user.click(card('Card a'));
  await user.selectOptions(await screen.findByLabelText('Blocked by'), 'KAN-2 Card b');
  await user.click(save());
  expect(card('Card a')).toHaveTextContent('Blocked by KAN-2');

  await user.click(card('Card b'));
  const dialog = await screen.findByRole('dialog', { name: 'KAN-2' });
  expect(within(dialog).getByText('Blocks')).toBeInTheDocument();
  expect(within(dialog).queryByRole('option', { name: /Card a/ })).not.toBeInTheDocument();
  await user.keyboard('{Escape}');

  card('Card a').focus();
  await user.keyboard('{Shift>}{ArrowRight}{ArrowRight}{/Shift}');
  expect(cardsIn('done')).toHaveLength(2);
  expect(status()).toHaveTextContent('“Card a” is done, but KAN-2 is not');

  await user.click(card('Card a'));
  await user.click(await screen.findByRole('button', { name: 'No longer blocked by KAN-2' }));
  await user.selectOptions(screen.getByLabelText('Column'), 'todo');
  await user.click(save());
  expect(card('Card a')).not.toHaveTextContent('Blocked');
});

it('starts a card from a template that was saved from another one', async () => {
  const { user } = await openApp(board);
  await user.click(card('Card a'));
  await user.type(await screen.findByLabelText('Description'), 'Steps');
  await user.click(screen.getByRole('button', { name: 'Save as template' }));
  expect(screen.getByRole('button', { name: 'Saved as template' })).toBeInTheDocument();
  await user.click(save());

  await user.keyboard('n');
  await user.selectOptions(await screen.findByLabelText('Template'), 'Card a');
  expect(screen.getByLabelText('Description')).toHaveValue('Steps');
  await user.keyboard('{Escape}{Escape}');

  await user.click(screen.getByRole('button', { name: 'Board settings' }));
  await user.click(await screen.findByRole('button', { name: 'Delete Card a' }));
  expect(screen.getByText(/^Open a card and save it/)).toBeInTheDocument();
});

it('starts a board from a saved one', async () => {
  const { user } = await openApp(board);
  await user.click(screen.getByRole('button', { name: 'Board settings' }));
  await user.click(await screen.findByRole('button', { name: 'Save as template' }));
  await user.keyboard('{Escape}');

  await user.click(screen.getByRole('button', { name: 'New board' }));
  await user.type(await screen.findByLabelText('Name'), 'Shop');
  await user.selectOptions(screen.getByLabelText('Start with'), 'Board');
  await user.click(save());
  expect(cardsIn('todo')).toEqual([]);

  await user.click(screen.getByRole('button', { name: 'New board' }));
  await user.selectOptions(await screen.findByLabelText('Start with'), 'Board');
  await user.click(screen.getByRole('button', { name: 'Delete template' }));
  expect(screen.getByLabelText('Start with')).toHaveDisplayValue('Three steps');
});
