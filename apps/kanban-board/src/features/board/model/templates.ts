import { makeBoardKey, type Board, type LabelTone } from './board';

export const TEMPLATE_NAMES = ['basic', 'software', 'empty'] as const;
export type TemplateName = (typeof TEMPLATE_NAMES)[number];

export interface TemplateTexts {
  /** The last column holds the finished cards. */
  columns: string[];
  labels: { name: string; tone: LabelTone }[];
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
