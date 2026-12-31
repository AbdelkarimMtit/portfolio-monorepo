import { useMessages } from '@/shared/i18n';
import { CheckField } from '@/shared/ui';
import type { Label } from '../model/board';
import { LabelMark } from './LabelMark';

interface LabelPickerProps {
  labels: Label[];
  selected: string[];
  onChange: (labelIds: string[]) => void;
}

export function LabelPicker({ labels, selected, onChange }: LabelPickerProps) {
  const messages = useMessages();
  return (
    <fieldset>
      <legend className="mb-1 font-medium text-muted">{messages.labels}</legend>
      {labels.length === 0 && <p>{messages.noLabels}</p>}
      <div className="flex flex-wrap gap-x-4">
        {labels.map((label) => (
          <CheckField
            key={label.id}
            label={<LabelMark label={label} />}
            isChecked={selected.includes(label.id)}
            onChange={(isChecked) => {
              onChange(
                isChecked ? [...selected, label.id] : selected.filter((id) => id !== label.id),
              );
            }}
          />
        ))}
      </div>
    </fieldset>
  );
}
