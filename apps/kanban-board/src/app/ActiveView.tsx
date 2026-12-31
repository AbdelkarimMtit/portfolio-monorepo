import { BoardView, CalendarView, ListView, type Cursor } from '@/features/board';
import { MetricsView } from '@/features/metrics';
import { EmptyBoard } from './EmptyBoard';
import type { CardActions } from './useCardActions';
import type { ViewState } from './useViewState';
import type { OpenDialog } from './WorkspaceDialogs';

interface ActiveViewProps {
  state: ViewState;
  cursor: Cursor;
  cardActions: CardActions;
  onOpen: (dialog: OpenDialog) => void;
}

/** The board, list or calendar, or an invitation while there are no columns. */
export function ActiveView({ state, cursor, cardActions, onOpen }: ActiveViewProps) {
  const { columns, rows, view } = state;
  const openCard = ({ id }: { id: string }) => {
    onOpen({ type: 'editCard', cardId: id });
  };

  if (columns.length === 0) {
    return (
      <EmptyBoard
        onAddColumn={() => {
          onOpen({ type: 'newColumn' });
        }}
      />
    );
  }

  switch (view) {
    case 'board':
      return (
        <BoardView
          columns={columns}
          lanes={state.lanes}
          cursor={cursor}
          onOpenCard={openCard}
          onAddCard={(columnId, values) => {
            onOpen({ type: 'newCard', columnId, values });
          }}
          onEditColumn={(columnId) => {
            onOpen({ type: 'editColumn', columnId });
          }}
          onAddColumn={() => {
            onOpen({ type: 'newColumn' });
          }}
          onMoveCard={cardActions.moveCard}
        />
      );
    case 'list':
      return (
        <ListView
          rows={rows}
          sortKey={state.sortKey}
          cursor={cursor}
          onSort={state.setSortKey}
          onOpenCard={openCard}
        />
      );
    case 'calendar':
      return (
        <CalendarView
          month={state.month}
          rows={rows}
          cursor={cursor}
          onMonthChange={state.setMonth}
          onOpenCard={openCard}
          onAddCard={(dueDate) => {
            const columnId = cardActions.getNewCardColumnId();
            if (columnId !== null) onOpen({ type: 'newCard', columnId, values: { dueDate } });
          }}
        />
      );
    case 'metrics':
      return state.flow && <MetricsView flow={state.flow} cursor={cursor} onOpenCard={openCard} />;
  }
}
