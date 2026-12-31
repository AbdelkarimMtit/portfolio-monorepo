import {
  getCalendarDays,
  getCardRows,
  getLanes,
  getVisibleArchive,
  getVisibleColumns,
  isLaneKey,
  isMonth,
  isSortKey,
  isViewName,
  joinLanes,
  type Board,
  type CardPlace,
  type LaneKey,
  type ViewName,
  type VisibleColumn,
} from '@/features/board';
import { getFlow } from '@/features/metrics';
import { toIsoDate } from '@/shared/lib/dates';
import { useQueryParam } from '@/shared/lib/useQueryParam';

/** The rows as one column, for a view where the cursor only walks through a list. */
function toSingleColumn(rows: CardPlace[]): VisibleColumn[] {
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
  const [laneParam, setLaneParam] = useQueryParam('rows');

  const board = boards.find(({ id }) => id === boardId) ?? boards[0];
  if (!board) throw new Error('A workspace always has a board');

  const now = new Date();
  const today = toIsoDate(now);
  const view: ViewName = isViewName(viewParam) ? viewParam : 'board';
  const sortKey = isSortKey(sortParam) ? sortParam : 'status';
  const month = isMonth(monthParam) ? monthParam : today.slice(0, 7);

  const columns = getVisibleColumns(board, query, today);
  const laneKey = isLaneKey(laneParam) ? laneParam : null;
  const lanes = getLanes(board, columns, laneKey);
  const rows = getCardRows(columns, view === 'calendar' ? 'due' : sortKey);
  const days = new Set(view === 'calendar' ? getCalendarDays(month) : []);

  const flow =
    view === 'metrics'
      ? getFlow({ board, open: rows, archived: getVisibleArchive(board, query, today), now })
      : null;

  function getCursorColumns(): VisibleColumn[] {
    switch (view) {
      case 'board':
        return joinLanes(lanes);
      case 'list':
        return toSingleColumn(rows);
      case 'calendar':
        return toSingleColumn(rows.filter(({ card }) => days.has(card.dueDate ?? '')));
      case 'metrics':
        return toSingleColumn(flow?.waiting ?? []);
    }
  }

  return {
    board,
    today,
    view,
    query,
    sortKey,
    month,
    columns,
    laneKey,
    lanes,
    rows,
    /** Only while the metrics are on screen. */
    flow,
    /** The cards in the order the cursor walks through them. */
    cursorColumns: getCursorColumns(),
    openBoard: (id: string) => {
      setBoardId(id);
      if (id !== board.id) setQuery('');
    },
    setView: (name: ViewName) => {
      setViewParam(name);
    },
    setQuery,
    setLaneKey: (key: LaneKey | null) => {
      setLaneParam(key ?? '');
    },
    setSortKey: setSortParam,
    setMonth,
    /** Turns the calendar to the month of a day that it does not show. */
    showDay: (day: string) => {
      if (!days.has(day)) setMonth(day.slice(0, 7));
    },
  };
}

export type ViewState = ReturnType<typeof useViewState>;
