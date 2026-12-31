import { addDays, DAY_IN_MS, toIsoDate } from '@/shared/lib/dates';
import { EMPTY_DRAFT, type Board, type CardDraft } from './board';
import { boardReducer, type BoardAction } from './boardReducer';
import { createBoard, type TemplateTexts } from './templates';

export interface StarterCardTexts {
  title: string;
  description: string;
  checklist?: string[];
  comment?: string;
}

interface StarterCard extends Partial<Pick<CardDraft, 'priority'>> {
  /** How many days ago the card came into each column, from the first one on. */
  steps: number[];
  labels?: number[];
  person?: number;
  /** The names of the cards that have to be finished first. */
  blockedBy?: string[];
  dueInDays?: number;
  /** How many items of the checklist are ticked. */
  done?: number;
}

/** Where the cards of the example are. One of them is overdue, to show what that looks like. */
const STARTER_CARDS = {
  services: { steps: [16], person: 1, labels: [1], dueInDays: 6 },
  privacy: { steps: [12], person: 1, labels: [1], priority: 'high', dueInDays: 9 },
  launch: { steps: [9], blockedBy: ['form', 'home'], dueInDays: 14 },
  images: { steps: [7], person: 2, labels: [2], priority: 'low' },
  menu: { steps: [6, 4.2], person: 2, labels: [3], priority: 'urgent', dueInDays: -1 },
  form: { steps: [14, 3], person: 2, labels: [2], dueInDays: 3, done: 1 },
  home: { steps: [19, 11, 7.5], person: 0, labels: [0], priority: 'high', dueInDays: 1, done: 3 },
  sitemap: { steps: [24, 19, 10, 6], person: 1, labels: [1], done: 3 },
  interviews: { steps: [21, 12, 7, 4], person: 0 },
} satisfies Record<string, StarterCard>;

/** Cards that were finished in the weeks before and then archived, so the metrics have a past. */
const FINISHED_STEPS = [
  [66, 60, 57, 53],
  [64, 58, 54, 50],
  [61, 52, 50, 45],
  [57, 48, 47, 43],
  [55, 47, 43, 38],
  [52, 43, 39, 33],
  [50, 41, 38, 32],
  [47, 36, 35, 30],
  [44, 35, 30, 25],
  [40, 31, 27, 22],
  [37, 28, 25, 18],
  [34, 25, 23, 17],
  [32, 22, 18, 13],
  [30, 20, 16, 10],
];
const DAYS_UNTIL_ARCHIVED = 2;

export type StarterCardName = keyof typeof STARTER_CARDS;

export interface StarterTexts extends TemplateTexts {
  name: string;
  cards: Record<StarterCardName, StarterCardTexts>;
  /** The titles of the cards that are already in the archive. */
  finished: string[];
}

function writeComments(text: string | undefined, at: string): CardDraft['comments'] {
  return text === undefined ? [] : [{ id: crypto.randomUUID(), text, at }];
}

type TimedAction = BoardAction & { at: string };

/** The board of a first visit. It shows a small project in the middle of its work. */
export function createStarterBoard(texts: StarterTexts, now: string): Board {
  const board = createBoard(texts.name, texts);
  const today = toIsoDate(new Date(now));
  const names = Object.keys(STARTER_CARDS) as StarterCardName[];
  const cardIds = new Map<string, string>(names.map((name) => [name, crypto.randomUUID()]));
  const daysAgo = (days: number) =>
    new Date(new Date(now).getTime() - days * DAY_IN_MS).toISOString();

  /** The card appears in the first column and then moves on, one step at a time. */
  function walk(cardId: string, steps: number[], draft: CardDraft): TimedAction[] {
    return board.columns.slice(0, steps.length).map(({ id: columnId }, index) => {
      const at = daysAgo(steps[index] ?? 0);
      return index === 0
        ? { type: 'addCard', at, columnId, cardId, draft }
        : { type: 'moveCard', at, columnId, cardId, beforeCardId: null };
    });
  }

  function writeDraft(name: StarterCardName): CardDraft {
    const {
      steps,
      labels = [],
      person,
      blockedBy = [],
      dueInDays,
      done = 0,
      ...rest
    }: StarterCard = STARTER_CARDS[name];
    const { checklist = [], comment, ...words } = texts.cards[name];
    return {
      ...EMPTY_DRAFT,
      ...rest,
      ...words,
      dueDate: dueInDays === undefined ? null : addDays(today, dueInDays),
      labelIds: labels.flatMap((index) => board.labels[index]?.id ?? []),
      assigneeId: person === undefined ? null : (board.people[person]?.id ?? null),
      blockedBy: blockedBy.flatMap((other) => cardIds.get(other) ?? []),
      checklist: checklist.map((text, index) => ({
        id: crypto.randomUUID(),
        text,
        isDone: index < done,
      })),
      comments: writeComments(comment, daysAgo(steps.at(-1) ?? 0)),
    };
  }

  const open = names.flatMap((name) =>
    walk(cardIds.get(name) ?? '', STARTER_CARDS[name].steps, writeDraft(name)),
  );
  const finished = FINISHED_STEPS.flatMap((steps, index): TimedAction[] => {
    const cardId = crypto.randomUUID();
    const at = daysAgo((steps.at(-1) ?? 0) - DAYS_UNTIL_ARCHIVED);
    return [
      ...walk(cardId, steps, {
        ...EMPTY_DRAFT,
        title: texts.finished[index] ?? String(index),
        assigneeId: board.people[index % board.people.length]?.id ?? null,
      }),
      { type: 'archiveCard', at, cardId },
    ];
  });
  return [...open, ...finished]
    .sort((first, second) => first.at.localeCompare(second.at))
    .reduce<Board>(boardReducer, board);
}
