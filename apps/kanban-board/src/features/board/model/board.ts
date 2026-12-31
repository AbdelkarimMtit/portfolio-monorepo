import { z } from 'zod';

export const PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;
export const TONES = ['red', 'orange', 'green', 'teal', 'blue', 'violet'] as const;

export const TITLE_MAX_LENGTH = 120;
export const TEXT_MAX_LENGTH = 5000;
export const TAG_MAX_LENGTH = 30;
const MAX_LIMIT = 99;

export const titleSchema = z.string().trim().min(1).max(TITLE_MAX_LENGTH);
export const limitSchema = z.int().min(1).max(MAX_LIMIT).nullable();

const id = z.string().min(1);
const text = z.string().max(TEXT_MAX_LENGTH);
const moment = z.iso.datetime();

/** A name with a colour. Labels and people are both of this kind. */
const tagSchema = z.object({
  id,
  name: z.string().trim().min(1).max(TAG_MAX_LENGTH),
  tone: z.enum(TONES),
});

const activitySchema = z.discriminatedUnion('type', [
  z.object({ type: z.enum(['created', 'edited', 'archived', 'restored']), at: moment }),
  z.object({ type: z.literal('moved'), at: moment, from: z.string(), to: z.string() }),
]);

const checklistSchema = z.array(z.object({ id, text: titleSchema, isDone: z.boolean() }));

/** What new cards can start with. The title may be empty, since it often differs. */
const cardTemplateSchema = z.object({
  id,
  name: titleSchema,
  values: z.object({
    title: z.string().max(TITLE_MAX_LENGTH),
    description: text,
    priority: z.enum(PRIORITIES),
    labelIds: z.array(id),
    checklist: checklistSchema,
  }),
});

const cardSchema = z.object({
  id,
  /** The number in the key people see, such as the 12 in KAN-12. */
  number: z.int().positive(),
  title: titleSchema,
  description: text,
  priority: z.enum(PRIORITIES),
  dueDate: z.iso.date().nullable(),
  labelIds: z.array(id),
  assigneeId: id.nullable().default(null),
  /** The cards that have to be finished before this one. */
  blockedBy: z.array(id).default([]),
  checklist: checklistSchema,
  comments: z.array(z.object({ id, text: text.min(1), at: moment })),
  activity: z.array(activitySchema),
  /** The columns the card has been in and since when, oldest first. Files from before it exist. */
  path: z.array(z.object({ columnId: id, at: moment })).default([]),
});

const columnSchema = z.object({
  id,
  title: titleSchema,
  /** How many cards the column should hold at most. */
  limit: limitSchema,
  /** Cards here are finished, so they are never overdue. */
  isDone: z.boolean(),
  cardIds: z.array(id),
});

function isUnique(values: string[]): boolean {
  return new Set(values).size === values.length;
}

interface BoardParts {
  columns: { id: string; cardIds: string[] }[];
  labels: Tag[];
  people: Tag[];
  archive: { cardId: string }[];
  cards: Record<string, Card>;
  cardTemplates: CardTemplate[];
}

/** Every card is in one column or in the archive. */
function isComplete({ columns, archive, cards }: BoardParts): boolean {
  const placed = [
    ...columns.flatMap((column) => column.cardIds),
    ...archive.map((entry) => entry.cardId),
  ];
  return (
    isUnique(placed) &&
    isUnique(columns.map((column) => column.id)) &&
    placed.length === Object.keys(cards).length &&
    placed.every((cardId) => cards[cardId]?.id === cardId)
  );
}

/** Nothing points to a label, person or card that is missing. */
function isConnected({ labels, people, cards, cardTemplates }: BoardParts): boolean {
  const labelIds = new Set(labels.map((label) => label.id));
  const personIds = new Set([null, ...people.map((person) => person.id)]);
  return (
    [...Object.values(cards), ...cardTemplates.map(({ values }) => values)].every((card) =>
      card.labelIds.every((labelId) => labelIds.has(labelId)),
    ) &&
    Object.values(cards).every(
      (card) =>
        personIds.has(card.assigneeId) &&
        card.blockedBy.every((cardId) => cardId !== card.id && Object.hasOwn(cards, cardId)),
    )
  );
}

export const boardSchema = z
  .object({
    id,
    name: titleSchema,
    key: z.string().regex(/^[A-Z0-9]{1,4}$/),
    nextNumber: z.int().positive(),
    columns: z.array(columnSchema),
    labels: z.array(tagSchema),
    people: z.array(tagSchema).default([]),
    cardTemplates: z.array(cardTemplateSchema).default([]),
    cards: z.record(z.string(), cardSchema),
    archive: z.array(z.object({ cardId: id, columnId: id })),
  })
  .refine(
    (board) => isComplete(board) && isConnected(board),
    'The parts of the board do not match',
  );

export type Board = z.infer<typeof boardSchema>;
export type CardTemplate = z.infer<typeof cardTemplateSchema>;
export type Card = z.infer<typeof cardSchema>;
export type Column = z.infer<typeof columnSchema>;
export type Tag = z.infer<typeof tagSchema>;
export type Label = Tag;
export type Person = Tag;
export type Tone = Tag['tone'];
export type Priority = Card['priority'];
export type Activity = Card['activity'][number];
export type ChecklistItem = Card['checklist'][number];
export type Comment = Card['comments'][number];

/** The part of a card that people write themselves. */
export type CardDraft = Omit<Card, 'id' | 'number' | 'activity' | 'path'>;
export type ColumnDraft = Omit<Column, 'id' | 'cardIds'>;

export const EMPTY_DRAFT: CardDraft = {
  title: '',
  description: '',
  priority: 'normal',
  dueDate: null,
  labelIds: [],
  assigneeId: null,
  blockedBy: [],
  checklist: [],
  comments: [],
};

export function toDraft({ id, number, activity, path, ...draft }: Card): CardDraft {
  return draft;
}

export function findColumnOfCard(board: Board, cardId: string): Column | undefined {
  return board.columns.find((column) => column.cardIds.includes(cardId));
}

export function getCardKey(board: Pick<Board, 'key'>, card: Pick<Card, 'number'>): string {
  return `${board.key}-${card.number}`;
}

/** Three letters for the card keys, taken from the name of the board. */
export function makeBoardKey(name: string): string {
  const letters = name
    .normalize('NFKD')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return letters.slice(0, 3) || 'KAN';
}

export function countDone(checklist: ChecklistItem[]): number {
  return checklist.filter((item) => item.isDone).length;
}

export function isOverdue(card: Card, column: Pick<Column, 'isDone'>, today: string): boolean {
  return !column.isDone && card.dueDate !== null && card.dueDate < today;
}

export function isOverLimit(column: { limit: number | null; total: number }): boolean {
  return column.limit !== null && column.total > column.limit;
}

/** One or two letters for a round mark, from the first and the last name. */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  const chosen = words.length > 1 ? [words[0], words.at(-1)] : words;
  return chosen
    .map((word) => /^./u.exec(word ?? '')?.[0] ?? '')
    .join('')
    .toUpperCase();
}
