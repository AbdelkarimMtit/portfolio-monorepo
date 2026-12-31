import { PRIORITIES, type Card, type Column } from './board';
import type { VisibleColumn } from './visibleColumns';

export const SORT_KEYS = ['status', 'number', 'title', 'priority', 'due'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

/** A card and the column it is in. */
export interface CardPlace {
  card: Card;
  column: Omit<Column, 'cardIds'>;
}

export interface CardRow extends CardPlace {
  column: VisibleColumn;
}

type Compare = (first: Card, second: Card) => number;

// Array sorting keeps the order of equal rows, so every list starts in board order.
const COMPARE: Record<SortKey, Compare> = {
  status: () => 0,
  number: (first, second) => first.number - second.number,
  title: (first, second) => first.title.localeCompare(second.title, undefined, { numeric: true }),
  priority: (first, second) =>
    PRIORITIES.indexOf(second.priority) - PRIORITIES.indexOf(first.priority),
  due: (first, second) => (first.dueDate ?? '9999').localeCompare(second.dueDate ?? '9999'),
};

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}

/** All visible cards in one list. Urgent cards and early dates come first. */
export function getCardRows(columns: VisibleColumn[], sortKey: SortKey): CardRow[] {
  return columns
    .flatMap((column) => column.cards.map((card) => ({ card, column })))
    .sort((first, second) => COMPARE[sortKey](first.card, second.card));
}
