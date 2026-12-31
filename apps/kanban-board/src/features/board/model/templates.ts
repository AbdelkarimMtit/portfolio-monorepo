import { addDays, toIsoDate } from '@/shared/lib/dates';
import { EMPTY_DRAFT, makeBoardKey, type Board, type CardDraft, type LabelTone } from './board';
import { boardReducer } from './boardReducer';

export const TEMPLATE_NAMES = ['basic', 'software', 'empty'] as const;
export type TemplateName = (typeof TEMPLATE_NAMES)[number];

export interface TemplateTexts {
  /** The last column holds the finished cards. */
  columns: string[];
  labels: { name: string; tone: LabelTone }[];
}

export interface StarterCardTexts {
  title: string;
  description: string;
  checklist?: string[];
  comment?: string;
}

interface StarterCard extends Partial<Pick<CardDraft, 'priority'>> {
  column: number;
  labels?: number[];
  dueInDays?: number;
  /** How many items of the checklist are ticked. */
  done?: number;
}

/** Where the cards of the example are. One of them is overdue, to show what that looks like. */
const STARTER_CARDS = {
  services: { column: 0, labels: [1], dueInDays: 6 },
  privacy: { column: 0, labels: [1], priority: 'high', dueInDays: 9 },
  launch: { column: 0, dueInDays: 14 },
  images: { column: 0, labels: [2], priority: 'low' },
  menu: { column: 1, labels: [3], priority: 'urgent', dueInDays: -1 },
  form: { column: 1, labels: [2], dueInDays: 3, done: 1 },
  home: { column: 2, labels: [0], priority: 'high', dueInDays: 1, done: 3 },
  sitemap: { column: 3, labels: [1], done: 3 },
  interviews: { column: 3 },
} satisfies Record<string, StarterCard>;

export type StarterCardName = keyof typeof STARTER_CARDS;

export interface StarterTexts extends TemplateTexts {
  name: string;
  cards: Record<StarterCardName, StarterCardTexts>;
}

const makeId = () => crypto.randomUUID();

export function createBoard(name: string, { columns, labels }: TemplateTexts): Board {
  return {
    id: makeId(),
    name,
    key: makeBoardKey(name),
    nextNumber: 1,
    columns: columns.map((title, index) => ({
      id: makeId(),
      title,
      limit: null,
      isDone: index === columns.length - 1,
      cardIds: [],
    })),
    labels: labels.map((label) => ({ ...label, id: makeId() })),
    cards: {},
    archive: [],
  };
}

/** The board of a first visit. It shows a small project in the middle of its work. */
export function createStarterBoard(texts: StarterTexts, at: string): Board {
  const today = toIsoDate(new Date(at));
  const cards = Object.entries(STARTER_CARDS) as [StarterCardName, StarterCard][];
  return cards.reduce(
    (board, [name, card]) => {
      const { column, labels = [], dueInDays, priority = 'normal', done = 0 } = card;
      const { title, description, checklist = [], comment } = texts.cards[name];
      return boardReducer(board, {
        type: 'addCard',
        at,
        columnId: board.columns[column]?.id ?? '',
        cardId: makeId(),
        draft: {
          ...EMPTY_DRAFT,
          title,
          description,
          priority,
          dueDate: dueInDays === undefined ? null : addDays(today, dueInDays),
          labelIds: labels.flatMap((index) => board.labels[index]?.id ?? []),
          checklist: checklist.map((text, index) => ({ id: makeId(), text, isDone: index < done })),
          comments: comment === undefined ? [] : [{ id: makeId(), text: comment, at }],
        },
      });
    },
    createBoard(texts.name, texts),
  );
}
