import { useState, type SubmitEvent } from 'react';
import { useMessages } from '@/shared/i18n';
import { Button, Dialog, Field, SelectField } from '@/shared/ui';
import {
  getCardKey,
  PRIORITIES,
  TEXT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  toDraft,
  type Card,
  type CardDraft,
} from '../model/board';
import { ActivityList } from './ActivityList';
import { useBoardInfo } from './BoardInfo';
import { ChecklistEditor } from './ChecklistEditor';
import { CommentEditor } from './CommentEditor';
import { LabelPicker } from './LabelPicker';

interface CardDialogProps {
  /** The card to edit, or null to write a new one. */
  card: Card | null;
  /** What a new card starts with. */
  initialDraft: CardDraft;
  initialColumnId: string;
  onSave: (draft: CardDraft, columnId: string) => void;
  onArchive: () => void;
  onDelete: () => void;
  onClose: () => void;
}

function tidy(draft: CardDraft): CardDraft {
  return {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    checklist: draft.checklist
      .map((item) => ({ ...item, text: item.text.trim() }))
      .filter((item) => item.text),
  };
}

export function CardDialog({
  card,
  initialDraft,
  initialColumnId,
  onSave,
  onArchive,
  onDelete,
  onClose,
}: CardDialogProps) {
  const messages = useMessages();
  const { board } = useBoardInfo();
  const original = card ? toDraft(card) : initialDraft;
  const [draft, setDraft] = useState(original);
  const [columnId, setColumnId] = useState(initialColumnId);
  const [hasError, setHasError] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  function change(changes: Partial<CardDraft>) {
    setDraft((latest) => ({ ...latest, ...changes }));
    setIsLeaving(false);
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const finished = tidy(draft);
    if (finished.title) {
      onSave(finished, columnId);
      return;
    }
    setHasError(true);
    event.currentTarget.querySelector<HTMLElement>('[required]')?.focus();
  }

  function leave() {
    const isChanged =
      columnId !== initialColumnId || JSON.stringify(draft) !== JSON.stringify(original);
    if (isChanged && !isLeaving) setIsLeaving(true);
    else onClose();
  }

  return (
    <Dialog title={card ? getCardKey(board, card) : messages.newCard} size="wide" onClose={leave}>
      <form noValidate onSubmit={submit} className="grid gap-5">
        <Field label={messages.title} error={hasError ? messages.titleRequired : null}>
          {(attributes) => (
            <input
              {...attributes}
              required
              className={`${attributes.className} text-base font-semibold`}
              maxLength={TITLE_MAX_LENGTH}
              value={draft.title}
              autoComplete="off"
              onChange={(event) => {
                change({ title: event.target.value });
              }}
            />
          )}
        </Field>
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_15rem]">
          <div className="grid content-start gap-4 max-sm:grid-cols-2 sm:order-last sm:border-l sm:border-rule sm:pl-6">
            <SelectField
              label={messages.column}
              value={columnId}
              options={board.columns.map(({ id, title }) => ({ value: id, label: title }))}
              onValueChange={setColumnId}
            />
            <SelectField
              label={messages.priority}
              value={draft.priority}
              options={PRIORITIES.map((value) => ({ value, label: messages.priorities[value] }))}
              onValueChange={(priority) => {
                change({ priority });
              }}
            />
            <Field label={messages.dueDate}>
              {(attributes) => (
                <input
                  {...attributes}
                  type="date"
                  max="9999-12-31"
                  value={draft.dueDate ?? ''}
                  onChange={(event) => {
                    change({ dueDate: event.target.value || null });
                  }}
                />
              )}
            </Field>
            <div className="max-sm:col-span-2">
              <LabelPicker
                labels={board.labels}
                selected={draft.labelIds}
                onChange={(labelIds) => {
                  change({ labelIds });
                }}
              />
            </div>
          </div>
          <div className="grid content-start gap-5">
            <Field label={messages.description}>
              {(attributes) => (
                <textarea
                  {...attributes}
                  rows={4}
                  maxLength={TEXT_MAX_LENGTH}
                  value={draft.description}
                  onChange={(event) => {
                    change({ description: event.target.value });
                  }}
                />
              )}
            </Field>
            <ChecklistEditor
              items={draft.checklist}
              onChange={(checklist) => {
                change({ checklist });
              }}
            />
            <CommentEditor
              comments={draft.comments}
              onChange={(comments) => {
                change({ comments });
              }}
            />
            {card && <ActivityList activity={card.activity} />}
          </div>
        </div>
        <div className="sticky -bottom-5 -mx-5 -mb-5 flex flex-wrap items-center gap-2 border-t border-rule bg-raised px-5 py-3">
          <Button type="submit" tone="primary">
            {messages.save}
          </Button>
          <LeaveButtons isLeaving={isLeaving} onLeave={leave} onStay={change} />
          {card && !isLeaving && (
            <div className="ml-auto flex gap-1">
              <Button tone="quiet" onClick={onArchive}>
                {messages.archive}
              </Button>
              <Button tone="danger" onClick={onDelete}>
                {messages.delete}
              </Button>
            </div>
          )}
        </div>
      </form>
    </Dialog>
  );
}

interface LeaveButtonsProps {
  isLeaving: boolean;
  onLeave: () => void;
  onStay: (changes: Partial<CardDraft>) => void;
}

/** The way out. With unsaved changes it asks once before it throws them away. */
function LeaveButtons({ isLeaving, onLeave, onStay }: LeaveButtonsProps) {
  const messages = useMessages();
  if (!isLeaving) return <Button onClick={onLeave}>{messages.cancel}</Button>;
  return (
    <>
      <Button tone="danger" onClick={onLeave}>
        {messages.discard}
      </Button>
      <Button
        onClick={() => {
          onStay({});
        }}
      >
        {messages.keepEditing}
      </Button>
      <p role="alert">{messages.unsaved}</p>
    </>
  );
}
