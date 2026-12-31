import type { Label } from '../model/board';
import { TONE_CLASSES } from './tones';

export function LabelMark({ label }: { label: Label }) {
  return (
    <span
      className={`inline-block max-w-full truncate rounded-md px-1.5 py-0.5 text-xs font-semibold ${TONE_CLASSES[label.tone]}`}
    >
      {label.name}
    </span>
  );
}
