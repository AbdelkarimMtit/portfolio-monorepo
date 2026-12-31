import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useMessages } from '@/shared/i18n';
import { CONTROL_CLASS, IconButton } from '@/shared/ui';
import { TAG_MAX_LENGTH, TONES, type Tag } from '../model/board';
import { AddLine } from './AddLine';

interface TagEditorProps {
  title: string;
  /** The name of the field for the next one. */
  newLabel: string;
  tags: Tag[];
  renderTag: (tag: Tag) => ReactNode;
  onSave: (tag: Tag) => void;
  onDelete: (tagId: string) => void;
}

/** Edits what a board can put on its cards: a name with a colour, such as labels and people. */
export function TagEditor({ title, newLabel, tags, renderTag, onSave, onDelete }: TagEditorProps) {
  const messages = useMessages();
  return (
    <section className="grid gap-2">
      <h3>{title}</h3>
      {tags.map((tag) => (
        <div key={tag.id} className="flex items-center gap-2">
          <span className="flex min-w-0 flex-1">{renderTag(tag)}</span>
          <select
            aria-label={`${messages.colour}, ${tag.name}`}
            value={tag.tone}
            className={`${CONTROL_CLASS} max-w-32`}
            onChange={({ target }) => {
              const tone = TONES.find((value) => value === target.value);
              if (tone) onSave({ ...tag, tone });
            }}
          >
            {TONES.map((tone) => (
              <option key={tone} value={tone}>
                {messages.tones[tone]}
              </option>
            ))}
          </select>
          <IconButton
            icon={X}
            label={messages.deleteItem(tag.name)}
            onClick={() => {
              onDelete(tag.id);
            }}
          />
        </div>
      ))}
      <AddLine
        label={newLabel}
        maxLength={TAG_MAX_LENGTH}
        onAdd={(name) => {
          const tone = TONES[tags.length % TONES.length] ?? 'blue';
          onSave({ id: crypto.randomUUID(), name, tone });
        }}
      />
    </section>
  );
}
