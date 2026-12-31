import { useBoardInfo } from './BoardInfo';

const RADIUS = 3;
const LENGTH = 2 * Math.PI * RADIUS;

/** Fills up from the first column to the last, so the way of a card shows at a glance. */
export function StatusRing({ columnId }: { columnId: string }) {
  const { board } = useBoardInfo();
  const index = board.columns.findIndex((column) => column.id === columnId);
  const isDone = board.columns[index]?.isDone ?? false;
  const share = isDone ? 1 : Math.max(index, 0) / Math.max(board.columns.length - 1, 1);
  const colour = isDone ? 'text-accent' : index > 0 ? 'text-active' : 'text-edge';
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-4 shrink-0 ${colour}`}>
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.75" />
      {isDone ? (
        <>
          <circle cx="8" cy="8" r="7" fill="currentColor" />
          <path
            d="m5 8.2 2.1 2.1L11 6.2"
            fill="none"
            className="stroke-raised"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <circle
          cx="8"
          cy="8"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={RADIUS * 2 - 1}
          strokeDasharray={`${share * LENGTH} ${LENGTH}`}
          transform="rotate(-90 8 8)"
        />
      )}
    </svg>
  );
}
