import { screen, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { card, openApp } from '@/test/app';
import { makeBoard, makeCard } from '@/test/boards';

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

it('shows how long cards take and opens one that waits', async () => {
  const path = [
    { columnId: 'todo', at: daysAgo(5) },
    { columnId: 'doing', at: daysAgo(4) },
  ];
  const board = makeBoard(
    { todo: [], doing: ['a'], done: ['b'] },
    {
      cards: [
        makeCard('a', { path }),
        makeCard('b', { path: [...path, { columnId: 'done', at: daysAgo(1) }] }),
      ],
    },
  );
  const { user } = await openApp(board);
  await user.keyboard('4');
  expect(screen.getByText('Time per card', { selector: 'dt' }).nextSibling).toHaveTextContent(
    '3 days',
  );
  const times = screen.getByRole('region', { name: 'Time per card' });
  await user.click(within(times).getByText('Show as table'));
  expect(within(times).getByRole('row', { name: /Card b .* 3 days/ })).toBeInTheDocument();
  await user.click(card('Card a'));
  expect(await screen.findByLabelText('Title')).toHaveValue('Card a');
});

it('explains an empty board of numbers', async () => {
  const { user } = await openApp(makeBoard({ todo: ['a'], done: [] }));
  await user.keyboard('4');
  expect(screen.getAllByText(/Nothing was finished/)).toHaveLength(2);
  expect(screen.getByText('No card is in progress')).toBeInTheDocument();
});
