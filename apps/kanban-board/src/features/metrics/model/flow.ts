import { getMonday, type Board, type Card, type CardPlace } from '@/features/board';
import { addDays, DAY_IN_MS, toIsoDate } from '@/shared/lib/dates';

export const WEEKS_SHOWN = 8;
const WAITING_SHOWN = 5;

export interface FinishedCard {
  card: Card;
  at: string;
  /** Days from the first column to the end. */
  leadDays: number;
  /** Days from the start of the work to the end, or null when the card skipped the work. */
  cycleDays: number | null;
}

export interface ColumnFlow {
  id: string;
  title: string;
  /** The typical stay, or null while no card has been here. */
  days: number | null;
  current: number;
}

export interface WaitingCard extends CardPlace {
  days: number;
  isSlow: boolean;
}

export interface Flow {
  /** Oldest first, only from the weeks shown. */
  finished: FinishedCard[];
  leadDays: number | null;
  cycleDays: number | null;
  doneLately: number;
  doneBefore: number;
  inProgress: number;
  weeks: { start: string; count: number }[];
  columns: ColumnFlow[];
  /** The column of the work where cards stay the longest, or null when there is no choice. */
  bottleneckId: string | null;
  waiting: WaitingCard[];
}

interface FlowInput {
  board: Board;
  /** The cards in the columns. */
  open: CardPlace[];
  archived: CardPlace[];
  now: Date;
}

type Step = Card['path'][number];

function daysBetween(from: string, to: string): number {
  return (new Date(to).getTime() - new Date(from).getTime()) / DAY_IN_MS;
}

/** The middle value, which a single extreme card cannot distort. */
export function getMedian(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = values.toSorted((first, second) => first - second);
  const half = Math.floor(sorted.length / 2);
  const upper = sorted[half] ?? 0;
  return sorted.length % 2 === 1 ? upper : ((sorted[half - 1] ?? 0) + upper) / 2;
}

/** When the card reached the finished columns. A move from one to another does not count again. */
function finish({ card, column }: CardPlace, board: Board): FinishedCard | null {
  const isDone = (step: Step) =>
    board.columns.some(({ id, isDone }) => id === step.columnId && isDone);
  const steps = card.path.slice(card.path.findLastIndex((step) => !isDone(step)) + 1);
  const [end] = steps;
  const [first] = card.path;
  if (!column.isDone || !end || !first) return null;

  const start = card.path.find((step) => step.columnId !== board.columns[0]?.id && !isDone(step));
  return {
    card,
    at: end.at,
    leadDays: daysBetween(first.at, end.at),
    cycleDays: start ? daysBetween(start.at, end.at) : null,
  };
}

/** How long a card was in a column, once for each visit. */
function getStays(card: Card, columnId: string, end: string): number[] {
  return card.path.flatMap((step, index) =>
    step.columnId === columnId ? [daysBetween(step.at, card.path[index + 1]?.at ?? end)] : [],
  );
}

function getColumns({ board, open, archived, now }: FlowInput): ColumnFlow[] {
  const places = [
    ...open.map(({ card }) => ({ card, end: now.toISOString() })),
    // The clock of an archived card stops when it leaves the board.
    ...archived.map(({ card }) => ({ card, end: card.activity.at(-1)?.at ?? now.toISOString() })),
  ];
  return board.columns
    .filter(({ isDone }) => !isDone)
    .map(({ id, title }) => ({
      id,
      title,
      days: getMedian(places.flatMap(({ card, end }) => getStays(card, id, end))),
      current: open.filter(({ column }) => column.id === id).length,
    }));
}

function findBottleneck(columns: ColumnFlow[]): string | null {
  // Waiting in the first column is planning, not work that got stuck.
  const work = columns.slice(1).filter(({ days }) => days !== null);
  if (work.length < 2) return null;
  const longest = work.toSorted((first, second) => (second.days ?? 0) - (first.days ?? 0));
  return longest[0]?.id ?? null;
}

/** How work flows over a board, calculated from the path each card has taken. */
export function getFlow(input: FlowInput): Flow {
  const { board, open, archived, now } = input;
  const today = toIsoDate(now);
  const thisWeek = getMonday(today);
  const firstWeek = addDays(thisWeek, -7 * (WEEKS_SHOWN - 1));
  const dayOf = (moment: string) => toIsoDate(new Date(moment));

  const finished = [...open, ...archived]
    .flatMap((place) => finish(place, board) ?? [])
    .filter(({ at }) => dayOf(at) >= firstWeek)
    .sort((first, second) => first.at.localeCompare(second.at));
  const countDone = (from: string, to: string) =>
    finished.filter(({ at }) => dayOf(at) >= from && dayOf(at) < to).length;

  const columns = getColumns(input);
  const started = open.filter(({ column }) => !column.isDone && column.id !== board.columns[0]?.id);

  return {
    finished,
    leadDays: getMedian(finished.map(({ leadDays }) => leadDays)),
    cycleDays: getMedian(finished.flatMap(({ cycleDays }) => cycleDays ?? [])),
    doneLately: countDone(addDays(today, -6), addDays(today, 1)),
    doneBefore: countDone(addDays(today, -13), addDays(today, -6)),
    inProgress: started.length,
    weeks: Array.from({ length: WEEKS_SHOWN }, (_, index) => {
      const start = addDays(firstWeek, index * 7);
      return { start, count: countDone(start, addDays(start, 7)) };
    }),
    columns,
    bottleneckId: findBottleneck(columns),
    waiting: started
      .flatMap(({ card, column }) => {
        const since = card.path.at(-1)?.at;
        if (since === undefined) return [];
        const days = daysBetween(since, now.toISOString());
        const usual = columns.find(({ id }) => id === column.id)?.days ?? days;
        return [{ card, column, days, isSlow: days > usual }];
      })
      .sort((first, second) => second.days - first.days)
      .slice(0, WAITING_SHOWN),
  };
}
