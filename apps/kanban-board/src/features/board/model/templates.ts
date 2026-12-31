import { makeBoardKey, type Board, type Tone } from './board';

export const TEMPLATE_NAMES = ['basic', 'software', 'empty'] as const;
export type TemplateName = (typeof TEMPLATE_NAMES)[number];

interface CardTemplateTexts {
  name: string;
  description: string;
  checklist: string[];
  /** The positions of its labels on the board. */
  labels: number[];
}

export interface TemplateTexts {
  /** The last column holds the finished cards. */
  columns: string[];
  labels: { name: string; tone: Tone }[];
  cardTemplates?: CardTemplateTexts[];
  people?: { name: string; tone: Tone }[];
}

const makeId = () => crypto.randomUUID();

export function createBoard(name: string, texts: TemplateTexts): Board {
  const { columns, people = [], cardTemplates = [] } = texts;
  const labels = texts.labels.map((label) => ({ ...label, id: makeId() }));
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
    labels,
    people: people.map((person) => ({ ...person, id: makeId() })),
    cards: {},
    cardTemplates: cardTemplates.map((template) => ({
      id: makeId(),
      name: template.name,
      values: {
        title: '',
        description: template.description,
        priority: 'normal',
        labelIds: template.labels.flatMap((index) => labels[index]?.id ?? []),
        checklist: template.checklist.map((text) => ({ id: makeId(), text, isDone: false })),
      },
    })),
    archive: [],
  };
}

/** A copy of the board without its cards, to start others from. */
export function makeBoardTemplate(board: Board): Board {
  return {
    ...board,
    id: makeId(),
    nextNumber: 1,
    columns: board.columns.map((column) => ({ ...column, cardIds: [] })),
    cards: {},
    archive: [],
  };
}

export function createBoardFromTemplate(name: string, template: Board): Board {
  return { ...template, id: makeId(), name, key: makeBoardKey(name) };
}
