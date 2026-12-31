import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useMessages } from '@/shared/i18n';
import { IconButton } from '@/shared/ui';

interface ItemRowProps {
  name: string;
  /** What the row shows, when the name alone is not enough. */
  children?: ReactNode;
  /** More controls, before the one that deletes. */
  controls?: ReactNode;
  onDelete: () => void;
}

/** One line of a list in the settings, which can be deleted at its end. */
export function ItemRow({ name, children, controls, onDelete }: ItemRowProps) {
  const messages = useMessages();
  return (
    <div className="flex items-center gap-2">
      <span className="min-w-0 flex-1 truncate *:align-middle">{children ?? name}</span>
      {controls}
      <IconButton icon={X} label={messages.deleteItem(name)} onClick={onDelete} />
    </div>
  );
}
