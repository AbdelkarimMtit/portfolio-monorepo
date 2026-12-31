import { findColumnOfCard, getCardKey, type Board, type Card } from './board';

function isOpen(board: Board, cardId: string): boolean {
  return findColumnOfCard(board, cardId)?.isDone === false;
}

/** The cards that still hold this one up. Finished and archived cards no longer do. */
export function getOpenBlockers(board: Board, card: Pick<Card, 'blockedBy'>): Card[] {
  return card.blockedBy.flatMap((id) => (isOpen(board, id) ? (board.cards[id] ?? []) : []));
}

/** The blockers in the form `WEB-3, WEB-7`, or an empty text when nothing is in the way. */
export function listOpenBlockers(board: Board, card: Pick<Card, 'blockedBy'>): string {
  return getOpenBlockers(board, card)
    .map((blocker) => getCardKey(board, blocker))
    .join(', ');
}

/** The cards that wait for this one. */
export function getBlockedCards(board: Board, cardId: string): Card[] {
  return Object.values(board.cards).filter(
    (card) => card.blockedBy.includes(cardId) && isOpen(board, card.id),
  );
}

/** Follows the blockers of a card and the blockers of those. A circle in a file does no harm. */
function waitsFor(board: Board, fromId: string, targetId: string): boolean {
  const seen = new Set<string>();
  const queue = [fromId];
  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    if (id === targetId) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    queue.push(...(board.cards[id]?.blockedBy ?? []));
  }
  return false;
}

/** The cards that may block this one. Two cards never wait for each other. */
export function getPossibleBlockers(board: Board, cardId: string | null): Card[] {
  return board.columns
    .filter(({ isDone }) => !isDone)
    .flatMap(({ cardIds }) => cardIds)
    .filter((id) => cardId === null || !waitsFor(board, id, cardId))
    .flatMap((id) => board.cards[id] ?? []);
}
