import { useDroppable } from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import { useId } from 'react';
import { useMessages } from '@/shared/i18n';
import { getCellId } from '../model/dropTarget';
import type { Lane } from '../model/lanes';
import type { VisibleColumn } from '../model/visibleColumns';
import { useBoardInfo } from './BoardInfo';
import type { BoardViewProps } from './BoardView';
import { PriorityMark } from './CardFacts';
import { DropLine } from './CardItem';
import { CardStack, type CardStackProps } from './CardStack';
import { ColumnHeader } from './ColumnHeader';
import { PersonMark } from './PersonMark';

type LaneGridProps = Omit<BoardViewProps, 'onAddColumn' | 'onMoveCard'> &
  Pick<CardStackProps, 'drop'>;

/** The board in rows. The column titles stay on top and the name of a lane on the left. */
export function LaneGrid({ columns, lanes, onEditColumn, ...rest }: LaneGridProps) {
  const row = {
    gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
    minWidth: `${columns.length * 16}rem`,
  };
  return (
    <div className="flex-1 scroll-pt-14 overflow-auto px-3 pb-4 sm:px-5">
      <div style={row} className="sticky top-0 z-20 grid gap-2 bg-ground pb-2">
        {columns.map((column) => (
          <div key={column.id} className="rounded-xl bg-tray">
            <ColumnHeader
              column={column}
              onEdit={() => {
                onEditColumn(column.id);
              }}
            />
          </div>
        ))}
      </div>
      {lanes.map((lane) => (
        <LaneRow key={lane.id} lane={lane} row={row} {...rest} />
      ))}
    </div>
  );
}

function LaneName({ lane: { values } }: { lane: Lane }) {
  const { board } = useBoardInfo();
  if (values.priority) return <PriorityMark priority={values.priority} />;
  return <PersonMark person={board.people.find(({ id }) => id === values.assigneeId) ?? null} />;
}

interface LaneRowProps extends Pick<LaneGridProps, 'cursor' | 'drop' | 'onOpenCard' | 'onAddCard'> {
  lane: Lane;
  row: { gridTemplateColumns: string; minWidth: string };
}

function LaneRow({ lane, row, onAddCard, ...stack }: LaneRowProps) {
  const headingId = useId();
  const count = lane.columns.reduce((sum, { cards }) => sum + cards.length, 0);
  return (
    <section aria-labelledby={headingId} style={{ minWidth: row.minWidth }} className="pb-4">
      <h3 id={headingId} className="sticky left-0 inline-flex items-center gap-2 px-1 py-2">
        <LaneName lane={lane} />
        <span className="font-normal text-muted">{count}</span>
      </h3>
      <div style={row} className="grid gap-2">
        {lane.columns.map((column) => (
          <LaneCell
            key={column.id}
            laneId={lane.id}
            column={column}
            onAddCard={() => {
              onAddCard(column.id, lane.values);
            }}
            {...stack}
          />
        ))}
      </div>
    </section>
  );
}

interface LaneCellProps extends Omit<CardStackProps, 'label'> {
  laneId: string;
  column: VisibleColumn;
  onAddCard: () => void;
}

function LaneCell({ laneId, onAddCard, ...stack }: LaneCellProps) {
  const messages = useMessages();
  const { column, drop } = stack;
  const { setNodeRef } = useDroppable({ id: getCellId(laneId, column.id) });
  const isDropTargetAtEnd =
    drop?.laneId === laneId && drop.columnId === column.id && drop.beforeCardId === null;
  return (
    <div ref={setNodeRef} className="flex min-w-0 flex-col gap-1 rounded-xl bg-tray p-2">
      {column.cards.length > 0 && <CardStack label={column.title} {...stack} />}
      <div className="relative">
        {isDropTargetAtEnd && <DropLine />}
        <button
          type="button"
          aria-label={messages.newCardIn(column.title)}
          title={messages.newCardIn(column.title)}
          onClick={onAddCard}
          className="grid min-h-8 w-full place-items-center rounded-lg text-muted hover:bg-hover hover:text-ink"
        >
          <Plus aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  );
}
