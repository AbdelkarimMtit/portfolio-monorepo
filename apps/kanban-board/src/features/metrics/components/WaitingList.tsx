import { BlockedMark, CardButton, StatusRing, type Card, type Cursor } from '@/features/board';
import { useLocale, useMessages } from '@/shared/i18n';
import { formatDuration } from '@/shared/lib/dates';
import type { WaitingCard } from '../model/flow';

interface WaitingListProps {
  cards: WaitingCard[];
  cursor: Cursor;
  onOpenCard: (card: Card) => void;
}

export function WaitingList({ cards, cursor, onOpenCard }: WaitingListProps) {
  const { metrics } = useMessages();
  const locale = useLocale();
  if (cards.length === 0) return <p className="text-muted">{metrics.nothingWaiting}</p>;
  return (
    <ul className="-mx-2 grid">
      {cards.map(({ card, column, days, isSlow }) => (
        <li key={card.id} className="border-b border-rule last:border-b-0">
          <CardButton
            card={card}
            cursor={cursor}
            onOpenCard={onOpenCard}
            className="rounded-lg px-2 py-2.5 hover:bg-ground"
          >
            <span className="block font-medium">{card.title}</span>
            <span className="flex flex-wrap items-center gap-x-1.5 text-muted">
              <StatusRing columnId={column.id} />
              {metrics.inColumnFor(column.title, formatDuration(days, locale))}
              <BlockedMark card={card} column={column} />
              {isSlow && (
                <span className="font-semibold text-active">{metrics.slowerThanUsual}</span>
              )}
            </span>
          </CardButton>
        </li>
      ))}
    </ul>
  );
}
