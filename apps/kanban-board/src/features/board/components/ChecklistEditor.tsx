import { X } from 'lucide-react';
import { useMessages } from '@/shared/i18n';
import { IconButton } from '@/shared/ui';
import { countDone, TITLE_MAX_LENGTH, type ChecklistItem } from '../model/board';
import { AddLine } from './AddLine';

interface ChecklistEditorProps {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
}

export function ChecklistEditor({ items, onChange }: ChecklistEditorProps) {
  const messages = useMessages();

  function change(id: string, changes: Partial<ChecklistItem>) {
    onChange(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1.5 font-medium text-muted">
        {messages.checklist}
        {items.length > 0 && ` ${messages.checklistProgress(countDone(items), items.length)}`}
      </legend>
      {items.length > 0 && (
        <div aria-hidden="true" className="h-1.5 rounded-full bg-hover">
          <div
            className="h-full rounded-full bg-accent transition-[width]"
            style={{ width: `${(countDone(items) / items.length) * 100}%` }}
          />
        </div>
      )}
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-4.5 shrink-0 accent-accent"
            aria-label={item.text}
            checked={item.isDone}
            onChange={(event) => {
              change(item.id, { isDone: event.target.checked });
            }}
          />
          <input
            aria-label={messages.itemText}
            value={item.text}
            maxLength={TITLE_MAX_LENGTH}
            className={`min-h-9 min-w-0 flex-1 rounded-lg bg-transparent px-2 hover:bg-hover ${item.isDone ? 'text-muted line-through' : ''}`}
            onChange={(event) => {
              change(item.id, { text: event.target.value });
            }}
          />
          <IconButton
            icon={X}
            label={messages.deleteItem(item.text)}
            onClick={() => {
              onChange(items.filter((other) => other.id !== item.id));
            }}
          />
        </div>
      ))}
      <AddLine
        label={messages.newItem}
        maxLength={TITLE_MAX_LENGTH}
        onAdd={(text) => {
          onChange([...items, { id: crypto.randomUUID(), text, isDone: false }]);
        }}
      />
    </fieldset>
  );
}
