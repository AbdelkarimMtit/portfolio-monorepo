import { screen, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { board, card, cardsIn, openApp } from '@/test/app';

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

const withPeople = {
  ...board,
  people: [
    { id: 'ana', name: 'Ana Reis', tone: 'green' as const },
    { id: 'ben', name: 'Ben Kurz', tone: 'orange' as const },
  ],
};
const row = (name: string) => screen.getByRole('region', { name: new RegExp(`^${name}`) });

it('adds a person in the settings and gives them a card', async () => {
  const { user } = await openApp(board);
  await user.click(screen.getByRole('button', { name: 'Board settings' }));
  await user.type(await screen.findByLabelText('New person'), 'Mia Lang{Enter}');
  await user.keyboard('{Escape}');
  await user.click(card('Card a'));
  await user.selectOptions(await screen.findByLabelText('Assigned to'), 'Mia Lang');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(card('Card a')).toHaveTextContent('Mia Lang');
});

it('divides the board into rows and starts new cards with the values of their row', async () => {
  const { user } = await openApp(withPeople);
  await user.click(screen.getByRole('button', { name: 'Rows' }));
  await user.click(await screen.findByRole('menuitemradio', { name: 'By person' }));
  expect(window.location.search).toBe('?rows=person');
  expect(within(row('No one')).getAllByRole('listitem')).toHaveLength(3);

  await user.click(within(row('Ben Kurz')).getByRole('button', { name: 'New card in doing' }));
  expect(await screen.findByLabelText('Assigned to')).toHaveDisplayValue('Ben Kurz');
  await user.type(screen.getByLabelText('Title'), 'Call{Enter}');
  expect(within(row('Ben Kurz')).getByRole('listitem')).toHaveTextContent('Call');

  await user.keyboard('{Shift>}{ArrowRight}{/Shift}');
  const done = within(row('Ben Kurz')).getByRole('list', { name: 'done' });
  expect(within(done).getByRole('listitem')).toHaveTextContent('Call');
  await user.keyboard('j');
  expect(card('Card c')).toHaveFocus();
});

it('filters by person from the menu', async () => {
  const { user } = await openApp(withPeople);
  await user.click(screen.getByRole('button', { name: 'Filter' }));
  await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Ana Reis' }));
  expect(cardsIn('todo')).toEqual([]);
  await user.click(screen.getByRole('menuitemcheckbox', { name: 'No one' }));
  expect(cardsIn('todo')).toEqual(['Card a', 'Card b']);
});
