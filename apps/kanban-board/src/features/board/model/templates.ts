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
}

interface StarterCard extends Partial<Pick<CardDraft, 'priority'>> {
  column: number;
  labels?: number[];
  dueInDays?: number;
}

/** Where the cards of the tour are. One of them is overdue on purpose, to have it found. */
const STARTER_CARDS = {
  move: { column: 0 },
  open: { column: 0, labels: [1], dueInDays: 2 },
  write: { column: 0 },
  command: { column: 0, labels: [1], priority: 'low' },
  filter: { column: 1, labels: [0], priority: 'high', dueInDays: -1 },
  view: { column: 1, dueInDays: 0 },
  remove: { column: 1 },
  keys: { column: 2 },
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

/** The board of a first visit. Its cards are a short tour of the app. */
export function createStarterBoard(texts: StarterTexts, at: string): Board {
  const today = toIsoDate(new Date(at));
  const cards = Object.entries(STARTER_CARDS) as [StarterCardName, StarterCard][];
  return cards.reduce(
    (board, [name, { column, labels = [], dueInDays, priority = 'normal' }]) => {
      const { title, description, checklist = [] } = texts.cards[name];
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
          checklist: checklist.map((text) => ({ id: makeId(), text, isDone: false })),
        },
      });
    },
    createBoard(texts.name, texts),
  );
}
