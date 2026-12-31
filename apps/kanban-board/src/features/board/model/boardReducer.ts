import {
  findColumnOfCard,
  toDraft,
  type Activity,
  type Board,
  type Card,
  type CardDraft,
  type CardTemplate,
  type Column,
  type ColumnDraft,
  type Label,
  type Person,
} from './board';
import { isSame } from './isSame';
import { deleteLabel, deletePerson, saveTag } from './tags';

export const ACTIVITY_LIMIT = 50;

export type BoardAction =
  | { type: 'addCard'; at: string; columnId: string; cardId: string; draft: CardDraft }
  | { type: 'updateCard'; at: string; cardId: string; draft: CardDraft }
  /** Places the card before another one, or at the end of the column when it is null. */
  | { type: 'moveCard'; at: string; cardId: string; columnId: string; beforeCardId: string | null }
  | { type: 'archiveCard'; at: string; cardId: string }
  | { type: 'restoreCard'; at: string; cardId: string }
  | { type: 'deleteCard'; cardId: string }
  | { type: 'addColumn'; columnId: string; draft: ColumnDraft }
  | { type: 'updateColumn'; columnId: string; draft: ColumnDraft }
  | { type: 'shiftColumn'; columnId: string; offset: -1 | 1 }
  | { type: 'deleteColumn'; columnId: string }
  | { type: 'saveLabel'; label: Label }
  | { type: 'deleteLabel'; labelId: string }
  | { type: 'savePerson'; person: Person }
  /** Their cards stay, without anyone assigned. */
  | { type: 'deletePerson'; personId: string }
  | { type: 'addCardTemplate'; template: CardTemplate }
  | { type: 'deleteCardTemplate'; templateId: string }
  | { type: 'renameBoard'; name: string };

type ActionOf<Type extends BoardAction['type']> = Extract<BoardAction, { type: Type }>;

type Handlers = {
  [Type in BoardAction['type']]: (board: Board, action: ActionOf<Type>) => Board;
};

const handlers: Handlers = {
  addCard,
  updateCard,
  moveCard,
  archiveCard,
  restoreCard,
  deleteCard,
  addColumn: (board, { columnId, draft }) => ({
    ...board,
    columns: [...board.columns, { ...draft, id: columnId, cardIds: [] }],
  }),
  updateColumn,
  shiftColumn,
  deleteColumn,
  saveLabel: (board, { label }) => {
    const labels = saveTag(board.labels, label);
    return labels === board.labels ? board : { ...board, labels };
  },
  deleteLabel: (board, { labelId }) => deleteLabel(board, labelId),
  savePerson: (board, { person }) => {
    const people = saveTag(board.people, person);
    return people === board.people ? board : { ...board, people };
  },
  deletePerson: (board, { personId }) => deletePerson(board, personId),
  addCardTemplate: (board, { template }) => ({
    ...board,
    cardTemplates: [...board.cardTemplates, template],
  }),
  deleteCardTemplate: (board, { templateId }) => {
    const cardTemplates = board.cardTemplates.filter(({ id }) => id !== templateId);
    return cardTemplates.length === board.cardTemplates.length
      ? board
      : { ...board, cardTemplates };
  },
  renameBoard: (board, { name }) => (name === board.name ? board : { ...board, name }),
};

/** Returns the same object when the action changes nothing, so undo never records an empty step. */
export function boardReducer(board: Board, action: BoardAction): Board {
  // The key and the action always come as a pair, which the compiler cannot follow.
  const handle = handlers[action.type] as (board: Board, action: BoardAction) => Board;
  return handle(board, action);
}

function log(card: Card, entry: Activity): Card {
  return { ...card, activity: [...card.activity, entry].slice(-ACTIVITY_LIMIT) };
}

/** Remembers that the card is in this column from now on. */
function enter(card: Card, columnId: string, at: string): Card {
  if (card.path.at(-1)?.columnId === columnId) return card;
  return { ...card, path: [...card.path, { columnId, at }] };
}

function withCard(board: Board, card: Card): Board {
  return { ...board, cards: { ...board.cards, [card.id]: card } };
}

function changeColumn(board: Board, columnId: string, change: (column: Column) => Column): Board {
  return {
    ...board,
    columns: board.columns.map((column) => (column.id === columnId ? change(column) : column)),
  };
}

function takeOut(board: Board, cardId: string): Board {
  return {
    ...board,
    columns: board.columns.map((column) =>
      column.cardIds.includes(cardId)
        ? { ...column, cardIds: column.cardIds.filter((id) => id !== cardId) }
        : column,
    ),
    archive: board.archive.filter((entry) => entry.cardId !== cardId),
  };
}

function append(board: Board, columnId: string, cardId: string): Board {
  return changeColumn(board, columnId, (column) => ({
    ...column,
    cardIds: [...column.cardIds, cardId],
  }));
}

/** Takes the cards off the board. Nothing waits for them any more. */
function dropCards(board: Board, cardIds: string[]): Board {
  const dropped = new Set(cardIds);
  const kept = Object.values(board.cards).filter(({ id }) => !dropped.has(id));
  return {
    ...board,
    cards: Object.fromEntries(
      kept.map((card) => [
        card.id,
        card.blockedBy.some((id) => dropped.has(id))
          ? { ...card, blockedBy: card.blockedBy.filter((id) => !dropped.has(id)) }
          : card,
      ]),
    ),
  };
}

function addCard(board: Board, { at, columnId, cardId, draft }: ActionOf<'addCard'>): Board {
  if (!board.columns.some((column) => column.id === columnId)) return board;
  const card: Card = {
    ...draft,
    id: cardId,
    number: board.nextNumber,
    activity: [{ type: 'created', at }],
    path: [{ columnId, at }],
  };
  return append(withCard({ ...board, nextNumber: board.nextNumber + 1 }, card), columnId, cardId);
}

function updateCard(board: Board, { at, cardId, draft }: ActionOf<'updateCard'>): Board {
  const card = board.cards[cardId];
  if (!card || isSame({ ...toDraft(card), ...draft }, toDraft(card))) return board;
  return withCard(board, log({ ...card, ...draft }, { type: 'edited', at }));
}

function moveCard(board: Board, action: ActionOf<'moveCard'>): Board {
  const { at, cardId, columnId, beforeCardId } = action;
  const card = board.cards[cardId];
  const source = findColumnOfCard(board, cardId);
  const target = board.columns.find((column) => column.id === columnId);
  if (!card || !source || !target || cardId === beforeCardId) return board;

  const others = target.cardIds.filter((id) => id !== cardId);
  const index = beforeCardId === null ? others.length : others.indexOf(beforeCardId);
  if (index === -1) return board;

  const place = (from: Board) =>
    changeColumn(from, columnId, (column) => ({
      ...column,
      cardIds: others.toSpliced(index, 0, cardId),
    }));
  if (source.id === target.id) {
    return source.cardIds.indexOf(cardId) === index ? board : place(board);
  }
  return withCard(
    place(takeOut(board, cardId)),
    log(enter(card, target.id, at), {
      type: 'moved',
      at,
      from: source.title,
      to: target.title,
    }),
  );
}

function archiveCard(board: Board, { at, cardId }: ActionOf<'archiveCard'>): Board {
  const card = board.cards[cardId];
  const source = findColumnOfCard(board, cardId);
  if (!card || !source) return board;
  const without = takeOut(board, cardId);
  return withCard(
    { ...without, archive: [{ cardId, columnId: source.id }, ...without.archive] },
    log(card, { type: 'archived', at }),
  );
}

/** Brings the card back to its column, or to the first one when that column is gone. */
function restoreCard(board: Board, { at, cardId }: ActionOf<'restoreCard'>): Board {
  const card = board.cards[cardId];
  const entry = board.archive.find((archived) => archived.cardId === cardId);
  const target = board.columns.find((column) => column.id === entry?.columnId) ?? board.columns[0];
  if (!card || !entry || !target) return board;
  return withCard(
    append(takeOut(board, cardId), target.id, cardId),
    log(enter(card, target.id, at), { type: 'restored', at }),
  );
}

function deleteCard(board: Board, { cardId }: ActionOf<'deleteCard'>): Board {
  return board.cards[cardId] ? dropCards(takeOut(board, cardId), [cardId]) : board;
}

function updateColumn(board: Board, { columnId, draft }: ActionOf<'updateColumn'>): Board {
  const column = board.columns.find(({ id }) => id === columnId);
  if (!column || isSame({ ...column, ...draft }, column)) return board;
  return changeColumn(board, columnId, (found) => ({ ...found, ...draft }));
}

function shiftColumn(board: Board, { columnId, offset }: ActionOf<'shiftColumn'>): Board {
  const from = board.columns.findIndex((column) => column.id === columnId);
  const column = board.columns[from];
  if (!column || !board.columns[from + offset]) return board;
  return {
    ...board,
    columns: board.columns.toSpliced(from, 1).toSpliced(from + offset, 0, column),
  };
}

function deleteColumn(board: Board, { columnId }: ActionOf<'deleteColumn'>): Board {
  const column = board.columns.find(({ id }) => id === columnId);
  if (!column) return board;
  return {
    ...dropCards(board, column.cardIds),
    columns: board.columns.filter(({ id }) => id !== columnId),
  };
}
