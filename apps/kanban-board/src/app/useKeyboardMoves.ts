import {
  findLane,
  getMoveDestination,
  getNeighbour,
  type Cursor,
  type Direction,
} from '@/features/board';
import type { CardActions } from './useCardActions';
import type { ViewState } from './useViewState';

const DAYS: Record<Direction, number> = { up: -7, down: 7, left: -1, right: 1 };

/** What the arrow keys do. In the calendar a card moves by days, elsewhere by columns and rows. */
export function useKeyboardMoves(state: ViewState, cursor: Cursor, cardActions: CardActions) {
  const { cardId } = cursor;
  const isSideways = (direction: Direction) => direction === 'left' || direction === 'right';
  /** On a board with rows, a card and the cursor stay in their row when they go sideways. */
  const getLaneColumns = (id: string) => findLane(state.lanes, id)?.columns ?? [];

  return {
    navigate(direction: Direction) {
      if (cardId === null) return;
      const isInLane = state.view === 'board' && isSideways(direction);
      const columns = isInLane ? getLaneColumns(cardId) : state.cursorColumns;
      cursor.focus(getNeighbour(columns, cardId, direction));
    },
    move(direction: Direction) {
      if (cardId === null) return;
      if (state.view === 'calendar') {
        const day = cardActions.shiftDueDate(cardId, DAYS[direction]);
        if (day !== null) state.showDay(day);
        return;
      }
      // Only the board shows the order of the cards, so only the column can change there.
      if (state.view !== 'board' && !isSideways(direction)) return;
      const destination = getMoveDestination(getLaneColumns(cardId), cardId, direction);
      if (destination) cardActions.moveCard(cardId, destination);
    },
  };
}
