import { getMoveDestination, getNeighbour, type Cursor, type Direction } from '@/features/board';
import type { CardActions } from './useCardActions';
import type { ViewState } from './useViewState';

const DAYS: Record<Direction, number> = { up: -7, down: 7, left: -1, right: 1 };

/** What the arrow keys do. In the calendar a card moves by days, elsewhere by columns and rows. */
export function useKeyboardMoves(state: ViewState, cursor: Cursor, cardActions: CardActions) {
  const { cardId } = cursor;
  return {
    navigate(direction: Direction) {
      if (cardId !== null) cursor.focus(getNeighbour(state.cursorColumns, cardId, direction));
    },
    move(direction: Direction) {
      if (cardId === null) return;
      if (state.view === 'calendar') {
        const day = cardActions.shiftDueDate(cardId, DAYS[direction]);
        if (day !== null) state.showDay(day);
        return;
      }
      const isSideways = direction === 'left' || direction === 'right';
      // Only the board shows the order of the cards, so only the column can change there.
      if (state.view !== 'board' && !isSideways) return;
      const destination = getMoveDestination(state.columns, cardId, direction);
      if (destination) cardActions.moveCard(cardId, destination);
    },
  };
}
