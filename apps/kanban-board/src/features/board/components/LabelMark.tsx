import type { Label, LabelTone } from '../model/board';

const TONES: Record<LabelTone, string> = {
  red: 'bg-tone-red',
  orange: 'bg-tone-orange',
  green: 'bg-tone-green',
  teal: 'bg-tone-teal',
  blue: 'bg-tone-blue',
  violet: 'bg-tone-violet',
};

export function LabelMark({ label }: { label: Omit<Label, 'id'> }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className={`size-2 ${TONES[label.tone]}`} />
      {label.name}
    </span>
  );
}
