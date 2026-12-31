import type { ReactNode } from 'react';
import { useMessages } from '@/shared/i18n';
import { CONTROL_CLASS } from '@/shared/ui';
import { TAG_MAX_LENGTH, TONES, type Tag } from '../model/board';
import { AddLine } from './AddLine';
import { ItemRow } from './ItemRow';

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
        <ItemRow
          key={tag.id}
          name={tag.name}
          controls={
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
          }
          onDelete={() => {
            onDelete(tag.id);
          }}
        >
          {renderTag(tag)}
        </ItemRow>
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
