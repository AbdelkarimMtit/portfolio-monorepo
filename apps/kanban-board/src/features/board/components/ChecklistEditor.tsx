import { useMessages } from '@/shared/i18n';
import { Button, CONTROL_CLASS } from '@/shared/ui';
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
      <legend className="text-muted">
        {messages.checklist}
        {items.length > 0 && ` ${messages.checklistProgress(countDone(items), items.length)}`}
      </legend>
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-5 shrink-0 accent-ink"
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
            className={`${CONTROL_CLASS} ${item.isDone ? 'text-muted line-through' : ''}`}
            onChange={(event) => {
              change(item.id, { text: event.target.value });
            }}
          />
          <Button
            aria-label={messages.deleteItem(item.text)}
            onClick={() => {
              onChange(items.filter((other) => other.id !== item.id));
            }}
          >
            <span aria-hidden="true">x</span>
          </Button>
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
