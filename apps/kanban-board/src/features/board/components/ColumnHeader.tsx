import { Ellipsis } from 'lucide-react';
import { useMessages } from '@/shared/i18n';
import { IconButton } from '@/shared/ui';
import { isOverLimit } from '../model/board';
import type { VisibleColumn } from '../model/visibleColumns';
import { StatusRing } from './StatusRing';

function ColumnCount({ column }: { column: VisibleColumn }) {
  const messages = useMessages();
  const count = messages.cardCount(column.cards.length, column.total);
  if (column.limit === null) return <span className="text-muted">{count}</span>;
  const isOver = isOverLimit(column);
  return (
    <span className={isOver ? 'font-semibold text-alert' : 'text-muted'}>
      {count}, {messages.limitOf(column.limit)}
      {isOver && <span className="sr-only">, {messages.overLimit}</span>}
    </span>
  );
}

interface ColumnHeaderProps {
  id?: string;
  column: VisibleColumn;
  onEdit: () => void;
}

export function ColumnHeader({ id, column, onEdit }: ColumnHeaderProps) {
  const messages = useMessages();
  return (
    <header className="flex min-w-0 items-center gap-2 py-1.5 pr-1.5 pl-3.5">
      <StatusRing columnId={column.id} />
      <h2 id={id} className="min-w-0 truncate">
        {column.title}
      </h2>
      <ColumnCount column={column} />
      <IconButton
        icon={Ellipsis}
        label={messages.editColumn(column.title)}
        onClick={onEdit}
        className="ml-auto"
      />
    </header>
  );
}
