import { addDays } from '@/shared/lib/dates';
import { getCardKey, isOverdue, PRIORITIES, type Board, type Card, type Column } from './board';
import { getOpenBlockers } from './dependencies';

export const DUE_FILTERS = ['overdue', 'today', 'week', 'none'] as const;

/** Finds the cards that wait for another one: `is:blocked`. */
export const BLOCKED = 'blocked';

/** Finds the cards that nobody has: `person:none`. */
export const NOBODY = 'none';

type FieldName = 'label' | 'person' | 'priority' | 'due' | 'is';

export interface FilterTerm {
  /** `text` for a plain word. */
  field: FieldName | 'text';
  value: string;
}

/** Makes texts comparable. Quotes go too, since they have a meaning in a query. */
export function normalize(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/\p{Mark}|"/gu, '')
    .toLowerCase();
}

/** Splits a query such as `report label:"big bug" due:week` into its terms. */
export function parseFilter(query: string): FilterTerm[] {
  const matches = query.matchAll(/(?:(label|person|priority|due|is):)?(?:"([^"]*)"?|(\S+))/gi);
  return [...matches].flatMap(([, field, quoted, word]) => {
    const value = normalize(quoted ?? word ?? '');
    return value ? [{ field: (field?.toLowerCase() ?? 'text') as FilterTerm['field'], value }] : [];
  });
}

function formatTerm({ field, value }: FilterTerm): string {
  const text = /\s/.test(value) ? `"${value}"` : value;
  return field === 'text' ? text : `${field}:${text}`;
}

export function hasTerm(query: string, term: FilterTerm): boolean {
  return parseFilter(query).some(
    ({ field, value }) => field === term.field && value === normalize(term.value),
  );
}

/** Adds the term to the query, or takes it out when it is there. */
export function toggleTerm(query: string, term: FilterTerm): string {
  const terms = parseFilter(query);
  const others = terms.filter(
    ({ field, value }) => field !== term.field || value !== normalize(term.value),
  );
  const next =
    others.length < terms.length ? others : [...terms, { ...term, value: normalize(term.value) }];
  return next.map(formatTerm).join(' ');
}

interface Context {
  board: Board;
  column: Column;
  today: string;
}

function isDue(card: Card, value: string, { column, today }: Context): boolean {
  if (card.dueDate === null) return value === 'none';
  switch (value) {
    case 'overdue':
      return isOverdue(card, column, today);
    case 'today':
      return card.dueDate === today;
    case 'week':
      return card.dueDate >= today && card.dueDate <= addDays(today, 6);
    default:
      return false;
  }
}

function isAssignedTo(card: Card, value: string, board: Board): boolean {
  const person = board.people.find(({ id }) => id === card.assigneeId);
  return person ? normalize(person.name) === value : value === NOBODY;
}

function matchesField(card: Card, field: FieldName, value: string, context: Context): boolean {
  switch (field) {
    case 'due':
      return isDue(card, value, context);
    case 'priority':
      return PRIORITIES.some((priority) => priority === value) && card.priority === value;
    case 'person':
      return isAssignedTo(card, value, context.board);
    case 'is':
      return (
        value === BLOCKED &&
        !context.column.isDone &&
        getOpenBlockers(context.board, card).length > 0
      );
    case 'label':
      return context.board.labels.some(
        (label) => normalize(label.name) === value && card.labelIds.includes(label.id),
      );
  }
}

/**
 * Builds the test for one query. All words have to match, and within a field one value is
 * enough: `priority:high priority:urgent` shows both.
 */
export function createCardFilter(query: string): (card: Card, context: Context) => boolean {
  const terms = parseFilter(query);
  const words = terms.filter(({ field }) => field === 'text').map(({ value }) => value);
  const fields = Map.groupBy(
    terms.filter((term): term is FilterTerm & { field: FieldName } => term.field !== 'text'),
    ({ field }) => field,
  );

  return (card, context) => {
    const text = normalize(`${getCardKey(context.board, card)} ${card.title} ${card.description}`);
    return (
      words.every((word) => text.includes(word)) &&
      [...fields].every(([field, options]) =>
        options.some(({ value }) => matchesField(card, field, value, context)),
      )
    );
  };
}
