import { Ban } from 'lucide-react';
import { useMessages } from '@/shared/i18n';
import type { Card, Column } from '../model/board';
import { listOpenBlockers } from '../model/dependencies';
import { useBoardInfo } from './BoardInfo';

interface BlockedMarkProps {
  card: Card;
  column: Pick<Column, 'isDone'>;
}

/** Names the cards that hold this one up. A finished card is no longer held up. */
export function BlockedMark({ card, column }: BlockedMarkProps) {
  const { workflow } = useMessages();
  const { board } = useBoardInfo();
  const keys = column.isDone ? '' : listOpenBlockers(board, card);
  return (
    keys && (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-alert">
        <Ban aria-hidden="true" className="size-3.5 shrink-0" />
        {workflow.isBlockedBy(keys)}
      </span>
    )
  );
}
