import { isSame } from './isSame';
import type { Board, Card, Tag } from './board';

/** Returns the same list when nothing changes. */
export function saveTag(tags: Tag[], tag: Tag): Tag[] {
  const current = tags.find(({ id }) => id === tag.id);
  if (!current) return [...tags, tag];
  if (isSame({ ...current, ...tag }, current)) return tags;
  return tags.map((other) => (other === current ? tag : other));
}

function changeCards(board: Board, change: (card: Card) => Card): Board['cards'] {
  return Object.fromEntries(Object.entries(board.cards).map(([id, card]) => [id, change(card)]));
}

function withoutLabel<Item extends { labelIds: string[] }>(item: Item, labelId: string): Item {
  if (!item.labelIds.includes(labelId)) return item;
  return { ...item, labelIds: item.labelIds.filter((id) => id !== labelId) };
}

export function deleteLabel(board: Board, labelId: string): Board {
  if (!board.labels.some(({ id }) => id === labelId)) return board;
  return {
    ...board,
    labels: board.labels.filter(({ id }) => id !== labelId),
    cards: changeCards(board, (card) => withoutLabel(card, labelId)),
    cardTemplates: board.cardTemplates.map((template) => ({
      ...template,
      values: withoutLabel(template.values, labelId),
    })),
  };
}

export function deletePerson(board: Board, personId: string): Board {
  if (!board.people.some(({ id }) => id === personId)) return board;
  return {
    ...board,
    people: board.people.filter(({ id }) => id !== personId),
    cards: changeCards(board, (card) =>
      card.assigneeId === personId ? { ...card, assigneeId: null } : card,
    ),
  };
}
