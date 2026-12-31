import {
  getCalendarDays,
  getCardRows,
  getVisibleColumns,
  isMonth,
  isSortKey,
  isViewName,
  type Board,
  type CardRow,
  type ViewName,
  type VisibleColumn,
} from '@/features/board';
import { toIsoDate } from '@/shared/lib/dates';
import { useQueryParam } from '@/shared/lib/useQueryParam';

/** The rows as one column, for a view where the cursor only walks through a list. */
function toSingleColumn(rows: CardRow[]): VisibleColumn[] {
  const cards = rows.map(({ card }) => card);
  return [{ id: 'all', title: '', limit: null, isDone: false, cards, total: cards.length }];
}

/** What is on screen. All of it lives in the address, so it survives a reload. */
export function useViewState(boards: Board[]) {
  const [boardId, setBoardId] = useQueryParam('board');
  const [viewParam, setViewParam] = useQueryParam('view');
  const [query, setQuery] = useQueryParam('q');
  const [sortParam, setSortParam] = useQueryParam('sort');
  const [monthParam, setMonth] = useQueryParam('month');

  const board = boards.find(({ id }) => id === boardId) ?? boards[0];
  if (!board) throw new Error('A workspace always has a board');

  const today = toIsoDate(new Date());
  const view: ViewName = isViewName(viewParam) ? viewParam : 'board';
  const sortKey = isSortKey(sortParam) ? sortParam : 'status';
  const month = isMonth(monthParam) ? monthParam : today.slice(0, 7);

  const columns = getVisibleColumns(board, query, today);
  const rows = getCardRows(columns, view === 'calendar' ? 'due' : sortKey);
  const days = new Set(view === 'calendar' ? getCalendarDays(month) : []);
  const shownRows =
    view === 'calendar' ? rows.filter(({ card }) => days.has(card.dueDate ?? '')) : rows;

  return {
    board,
    today,
    view,
    query,
    sortKey,
    month,
    columns,
    rows,
    /** The cards in the order the cursor walks through them. */
    cursorColumns: view === 'board' ? columns : toSingleColumn(shownRows),
    openBoard: (id: string) => {
      setBoardId(id);
      if (id !== board.id) setQuery('');
    },
    setView: (name: ViewName) => {
      setViewParam(name);
    },
    setQuery,
    setSortKey: setSortParam,
    setMonth,
    /** Turns the calendar to the month of a day that it does not show. */
    showDay: (day: string) => {
      if (!days.has(day)) setMonth(day.slice(0, 7));
    },
  };
}

export type ViewState = ReturnType<typeof useViewState>;
