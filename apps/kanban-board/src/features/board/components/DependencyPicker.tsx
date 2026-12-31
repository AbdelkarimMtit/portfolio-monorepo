import { X } from 'lucide-react';
import { useMessages } from '@/shared/i18n';
import { IconButton, SelectField } from '@/shared/ui';
import { getCardKey, type Card } from '../model/board';
import { getBlockedCards, getPossibleBlockers } from '../model/dependencies';
import { useBoardInfo } from './BoardInfo';
import { StatusRing } from './StatusRing';

interface DependencyPickerProps {
  /** Null for a card that is not saved yet, which nothing can wait for. */
  cardId: string | null;
  blockedBy: string[];
  onChange: (blockedBy: string[]) => void;
}

/** What has to be finished first, and what waits for this card. */
export function DependencyPicker({ cardId, blockedBy, onChange }: DependencyPickerProps) {
  const { workflow } = useMessages();
  const { board } = useBoardInfo();
  const options = getPossibleBlockers(board, cardId).filter(({ id }) => !blockedBy.includes(id));
  const waiting = cardId === null ? [] : getBlockedCards(board, cardId);
  const nameOf = (card: Card) => `${getCardKey(board, card)} ${card.title}`;

  return (
    <div className="grid grid-cols-1 gap-2">
      <SelectField
        label={workflow.blockedBy}
        value=""
        options={[
          { value: '', label: workflow.chooseBlocker },
          ...options.map((card) => ({ value: card.id, label: nameOf(card) })),
        ]}
        onValueChange={(id) => {
          if (id) onChange([...blockedBy, id]);
        }}
      />
      {blockedBy.length > 0 && (
        <ul aria-label={workflow.blockedBy} className="grid grid-cols-1 gap-1">
          {blockedBy
            .flatMap((id) => board.cards[id] ?? [])
            .map((card) => (
              <li key={card.id} className="flex items-center gap-1 rounded-lg bg-ground pl-2.5">
                <CardName card={card} />
                <IconButton
                  icon={X}
                  label={workflow.removeBlocker(getCardKey(board, card))}
                  onClick={() => {
                    onChange(blockedBy.filter((id) => id !== card.id));
                  }}
                />
              </li>
            ))}
        </ul>
      )}
      {waiting.length > 0 && (
        <section>
          <h3 className="mb-1 font-medium text-muted">{workflow.blocks}</h3>
          <ul className="grid grid-cols-1 gap-1">
            {waiting.map((card) => (
              <li key={card.id} className="flex min-h-9 items-center rounded-lg bg-ground px-2.5">
                <CardName card={card} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function CardName({ card }: { card: Card }) {
  const { board } = useBoardInfo();
  const column = board.columns.find(({ cardIds }) => cardIds.includes(card.id));
  return (
    <span className="flex min-w-0 flex-1 items-center gap-2" title={card.title}>
      {column && <StatusRing columnId={column.id} />}
      <span className="min-w-0 truncate">
        <span className="text-muted">{getCardKey(board, card)}</span> {card.title}
      </span>
    </span>
  );
}
