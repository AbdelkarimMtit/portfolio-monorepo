import type { Tone } from '../model/board';

/** Coloured text on a tint of the same colour. */
export const TONE_CLASSES: Record<Tone, string> = {
  red: 'bg-tone-red/12 text-tone-red',
  orange: 'bg-tone-orange/12 text-tone-orange',
  green: 'bg-tone-green/12 text-tone-green',
  teal: 'bg-tone-teal/12 text-tone-teal',
  blue: 'bg-tone-blue/12 text-tone-blue',
  violet: 'bg-tone-violet/12 text-tone-violet',
};
