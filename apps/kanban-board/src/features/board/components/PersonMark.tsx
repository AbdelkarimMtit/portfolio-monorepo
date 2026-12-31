import { UserRound } from 'lucide-react';
import { useMessages } from '@/shared/i18n';
import { getInitials, type Person } from '../model/board';
import { TONE_CLASSES } from './tones';

interface PersonMarkProps {
  /** Null when nobody has the card. */
  person: Person | null;
  isIconOnly?: boolean;
}

/** A person as a round mark with initials, with or without the name next to it. */
export function PersonMark({ person, isIconOnly = false }: PersonMarkProps) {
  const messages = useMessages();
  const name = person?.name ?? messages.nobody;
  return (
    <span className="relative inline-flex min-w-0 items-center gap-2" title={name}>
      <span
        aria-hidden="true"
        className={`grid size-6 shrink-0 place-items-center rounded-full text-[0.6875rem] leading-none font-bold ${person ? TONE_CLASSES[person.tone] : 'border border-dashed border-edge text-muted'}`}
      >
        {person ? getInitials(person.name) : <UserRound className="size-3.5" />}
      </span>
      <span className={isIconOnly ? 'sr-only' : 'truncate'}>{name}</span>
    </span>
  );
}
