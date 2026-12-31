import { useState, type SubmitEvent } from 'react';
import { useMessages } from '@/shared/i18n';
import { Button, CheckField, Dialog, Field } from '@/shared/ui';
import {
  limitSchema,
  TITLE_MAX_LENGTH,
  titleSchema,
  type Column,
  type ColumnDraft,
} from '../model/board';

interface ColumnDialogProps {
  /** The column to edit, or null to create one. */
  column: Column | null;
  onSave: (draft: ColumnDraft) => void;
  onShift: (offset: -1 | 1) => void;
  onDelete: () => void;
  onClose: () => void;
}

export function ColumnDialog({ column, onSave, onShift, onDelete, onClose }: ColumnDialogProps) {
  const messages = useMessages();
  const start = column ?? { title: '', limit: null, isDone: false };
  const [title, setTitle] = useState(start.title);
  const [limit, setLimit] = useState(String(start.limit ?? ''));
  const [isDone, setIsDone] = useState(start.isDone);
  const [isChecked, setIsChecked] = useState(false);

  const titleResult = titleSchema.safeParse(title);
  const limitResult = limitSchema.safeParse(limit.trim() === '' ? null : Number(limit));
  const getError = (result: { success: boolean }, text: string) =>
    isChecked && !result.success ? text : null;

  function submit(event: SubmitEvent) {
    event.preventDefault();
    setIsChecked(true);
    if (titleResult.success && limitResult.success) {
      onSave({ title: titleResult.data, limit: limitResult.data, isDone });
    }
  }

  return (
    <Dialog
      title={column ? messages.editColumn(column.title) : messages.newColumn}
      onClose={onClose}
    >
      <form noValidate onSubmit={submit} className="grid gap-4">
        <Field label={messages.title} error={getError(titleResult, messages.titleRequired)}>
          {(attributes) => (
            <input
              {...attributes}
              required
              maxLength={TITLE_MAX_LENGTH}
              value={title}
              autoComplete="off"
              onChange={(event) => {
                setTitle(event.target.value);
              }}
            />
          )}
        </Field>
        <Field
          label={messages.limit}
          hint={messages.limitHint}
          error={getError(limitResult, messages.limitInvalid)}
        >
          {(attributes) => (
            <input
              {...attributes}
              inputMode="numeric"
              value={limit}
              autoComplete="off"
              onChange={(event) => {
                setLimit(event.target.value);
              }}
            />
          )}
        </Field>
        <CheckField label={messages.columnIsDone} isChecked={isDone} onChange={setIsDone} />
        {column && (
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                onShift(-1);
              }}
            >
              ← {messages.moveLeft}
            </Button>
            <Button
              onClick={() => {
                onShift(1);
              }}
            >
              {messages.moveRight} →
            </Button>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" tone="primary">
            {messages.save}
          </Button>
          <Button onClick={onClose}>{messages.cancel}</Button>
          {column && (
            <Button tone="danger" className="sm:ml-auto" onClick={onDelete}>
              {messages.deleteColumn(column.cardIds.length)}
            </Button>
          )}
        </div>
      </form>
    </Dialog>
  );
}
