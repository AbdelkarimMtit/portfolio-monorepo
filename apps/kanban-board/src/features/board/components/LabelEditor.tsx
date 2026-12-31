import { useMessages } from '@/shared/i18n';
import { Button, CONTROL_CLASS } from '@/shared/ui';
import { LABEL_MAX_LENGTH, LABEL_TONES, type Label } from '../model/board';
import { AddLine } from './AddLine';
import { LabelMark } from './LabelMark';

interface LabelEditorProps {
  labels: Label[];
  onSave: (label: Label) => void;
  onDelete: (labelId: string) => void;
}

export function LabelEditor({ labels, onSave, onDelete }: LabelEditorProps) {
  const messages = useMessages();
  return (
    <section className="grid gap-2">
      <h3>{messages.labels}</h3>
      {labels.map((label) => (
        <div key={label.id} className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate">
            <LabelMark label={label} />
          </span>
          <select
            aria-label={`${messages.colour}, ${label.name}`}
            value={label.tone}
            className={`${CONTROL_CLASS} max-w-32`}
            onChange={({ target }) => {
              const tone = LABEL_TONES.find((value) => value === target.value);
              if (tone) onSave({ ...label, tone });
            }}
          >
            {LABEL_TONES.map((tone) => (
              <option key={tone} value={tone}>
                {messages.tones[tone]}
              </option>
            ))}
          </select>
          <Button
            aria-label={messages.deleteItem(label.name)}
            onClick={() => {
              onDelete(label.id);
            }}
          >
            <span aria-hidden="true">x</span>
          </Button>
        </div>
      ))}
      <AddLine
        label={messages.newLabel}
        maxLength={LABEL_MAX_LENGTH}
        onAdd={(name) => {
          const tone = LABEL_TONES[labels.length % LABEL_TONES.length] ?? 'blue';
          onSave({ id: crypto.randomUUID(), name, tone });
        }}
      />
    </section>
  );
}
