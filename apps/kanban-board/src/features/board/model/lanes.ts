import { PRIORITIES, type Board, type CardDraft } from './board';
import type { VisibleColumn } from './visibleColumns';

export const LANE_KEYS = ['person', 'priority'] as const;
export type LaneKey = (typeof LANE_KEYS)[number];

export function isLaneKey(value: string): value is LaneKey {
  return LANE_KEYS.some((key) => key === value);
}

/** What all cards of a lane share, and what a card takes over when it is dropped there. */
export type LaneValues = Partial<Pick<CardDraft, 'assigneeId' | 'priority'>>;

/** A row of the board: all columns, with only the cards that belong to the row. */
export interface Lane {
  id: string;
  values: LaneValues;
  columns: VisibleColumn[];
}

function getLaneValues(board: Board, key: LaneKey | null): (LaneValues & { id: string })[] {
  switch (key) {
    case null:
      return [{ id: 'all' }];
    case 'person':
      return [
        ...board.people.map(({ id }) => ({ id, assigneeId: id })),
        { id: 'nobody', assigneeId: null },
      ];
    case 'priority':
      return PRIORITIES.toReversed().map((priority) => ({ id: priority, priority }));
  }
}

/** Divides the board into rows, or makes one row of it without a key. */
export function getLanes(board: Board, columns: VisibleColumn[], key: LaneKey | null): Lane[] {
  return getLaneValues(board, key).map(({ id, ...values }) => ({
    id,
    values,
    columns: columns.map((column) => ({
      ...column,
      cards: column.cards.filter((card) =>
        Object.entries(values).every(([name, value]) => card[name as keyof LaneValues] === value),
      ),
    })),
  }));
}

/** The lane the card is in. The first one stands in while the card is not visible. */
export function findLane(lanes: Lane[], cardId: string): Lane | undefined {
  const holdsCard = ({ columns }: Lane) =>
    columns.some(({ cards }) => cards.some(({ id }) => id === cardId));
  return lanes.find(holdsCard) ?? lanes[0];
}

/** The columns with their cards in the order they have on screen, from the top lane down. */
export function joinLanes(lanes: Lane[]): VisibleColumn[] {
  const [first] = lanes;
  if (!first) return [];
  return first.columns.map((column, index) => ({
    ...column,
    cards: lanes.flatMap(({ columns }) => columns[index]?.cards ?? []),
  }));
}
