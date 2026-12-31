import {
  EMPTY_DRAFT,
  findColumnOfCard,
  getSuccessor,
  listOpenBlockers,
  toDraft,
  type Board,
  type BoardAction,
  type Card,
  type CardDraft,
  type Cursor,
  type Destination,
  type LaneValues,
  type VisibleColumn,
} from '@/features/board';
import { useLocale, useMessages } from '@/shared/i18n';
import { addDays, formatDay } from '@/shared/lib/dates';
import type { Notifier } from './useNotice';

interface Dependencies {
  board: Board;
  change: (...actions: BoardAction[]) => void;
  /** The cards in the order the cursor walks through them. */
  cursorColumns: VisibleColumn[];
  cursor: Cursor;
  notifier: Notifier;
}

/** What the user can do to cards. Keys, commands, buttons and dragging all end up here. */
export function useCardActions({ board, change, cursorColumns, cursor, notifier }: Dependencies) {
  const messages = useMessages();
  const locale = useLocale();
  const now = () => new Date().toISOString();

  function getNewCardColumnId(): string | null {
    const current = cursor.cardId === null ? undefined : findColumnOfCard(board, cursor.cardId);
    return (current ?? board.columns[0])?.id ?? null;
  }

  /** Says what happened, unless the card should not be there yet or there are too many. */
  function tellArrival(text: string, columnId: string, count: number, card: CardDraft) {
    const column = board.columns.find(({ id }) => id === columnId);
    const blockers = column?.isDone ? listOpenBlockers(board, card) : '';
    if (blockers) {
      notifier.warn(messages.workflow.stillBlocked(card.title, blockers));
    } else if (column && column.limit !== null && count > column.limit) {
      notifier.warn(messages.limitExceeded(column.title, column.limit));
    } else {
      notifier.tell(text);
    }
  }

  function addCard(draft: CardDraft, columnId: string) {
    const column = board.columns.find(({ id }) => id === columnId);
    const cardId = crypto.randomUUID();
    change({ type: 'addCard', at: now(), columnId, cardId, draft });
    cursor.focus(cardId);
    tellArrival(messages.created(draft.title), columnId, (column?.cardIds.length ?? 0) + 1, draft);
  }

  /** Takes a card away and leaves the cursor on its neighbour. */
  function removeCard(cardId: string, action: BoardAction, text: string) {
    change(action);
    cursor.focus(getSuccessor(cursorColumns, cardId));
    notifier.tell(text);
  }

  return {
    getNewCardColumnId,
    addCard,
    addCardWithTitle: (title: string) => {
      const columnId = getNewCardColumnId();
      if (columnId === null) notifier.warn(messages.needsColumn);
      else addCard({ ...EMPTY_DRAFT, title }, columnId);
    },
    saveCard: (card: Card, draft: CardDraft, columnId: string) => {
      const at = now();
      const isMoved = findColumnOfCard(board, card.id)?.id !== columnId;
      const move: BoardAction = {
        type: 'moveCard',
        at,
        cardId: card.id,
        columnId,
        beforeCardId: null,
      };
      change({ type: 'updateCard', at, cardId: card.id, draft }, ...(isMoved ? [move] : []));
      cursor.focus(card.id);
      const count = board.columns.find(({ id }) => id === columnId)?.cardIds.length ?? 0;
      if (isMoved) tellArrival(messages.saved(draft.title), columnId, count + 1, draft);
      else notifier.tell(messages.saved(draft.title));
    },
    moveCard: (
      cardId: string,
      { columnId, beforeCardId }: Destination,
      values: LaneValues = {},
    ) => {
      const target = board.columns.find((column) => column.id === columnId);
      const card = board.cards[cardId];
      if (!target || !card) return;
      const others = target.cardIds.filter((id) => id !== cardId);
      const index = beforeCardId === null ? others.length : others.indexOf(beforeCardId);
      const total = others.length + 1;
      const at = now();
      change(
        { type: 'updateCard', at, cardId, draft: { ...toDraft(card), ...values } },
        { type: 'moveCard', at, cardId, columnId, beforeCardId },
      );
      cursor.focus(cardId);
      const text = messages.moved(card.title, target.title, index + 1, total);
      if (target.cardIds.includes(cardId)) notifier.tell(text);
      else tellArrival(text, columnId, total, card);
    },
    shiftDueDate: (cardId: string, days: number): string | null => {
      const card = board.cards[cardId];
      if (!card?.dueDate) return null;
      const dueDate = addDays(card.dueDate, days);
      change({ type: 'updateCard', at: now(), cardId, draft: { ...toDraft(card), dueDate } });
      cursor.focus(cardId);
      notifier.tell(messages.dated(card.title, formatDay(dueDate, locale)));
      return dueDate;
    },
    archiveCard: (cardId: string) => {
      const title = board.cards[cardId]?.title ?? '';
      removeCard(cardId, { type: 'archiveCard', at: now(), cardId }, messages.archived(title));
    },
    deleteCard: (cardId: string) => {
      const title = board.cards[cardId]?.title ?? '';
      removeCard(cardId, { type: 'deleteCard', cardId }, messages.deleted(title));
    },
    restoreCard: (cardId: string) => {
      if (board.columns.length === 0) {
        notifier.warn(messages.needsColumn);
        return;
      }
      change({ type: 'restoreCard', at: now(), cardId });
      notifier.tell(messages.restored(board.cards[cardId]?.title ?? ''));
    },
  };
}

export type CardActions = ReturnType<typeof useCardActions>;
