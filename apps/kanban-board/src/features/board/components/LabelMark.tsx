import type { Label, LabelTone } from '../model/board';

const TONES: Record<LabelTone, string> = {
  red: 'bg-tone-red/12 text-tone-red',
  orange: 'bg-tone-orange/12 text-tone-orange',
  green: 'bg-tone-green/12 text-tone-green',
  teal: 'bg-tone-teal/12 text-tone-teal',
  blue: 'bg-tone-blue/12 text-tone-blue',
  violet: 'bg-tone-violet/12 text-tone-violet',
};

export function LabelMark({ label }: { label: Omit<Label, 'id'> }) {
  return (
    <span
      className={`inline-block max-w-full truncate rounded-md px-1.5 py-0.5 text-xs font-semibold ${TONES[label.tone]}`}
    >
      {label.name}
    </span>
  );
}
