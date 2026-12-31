import { useMessages } from '@/shared/i18n';
import { Field, SelectField } from '@/shared/ui';
import { PRIORITIES, type CardDraft } from '../model/board';
import { useBoardInfo } from './BoardInfo';
import { DependencyPicker } from './DependencyPicker';
import { LabelPicker } from './LabelPicker';

interface CardFieldsProps {
  cardId: string | null;
  draft: CardDraft;
  onChange: (changes: Partial<CardDraft>) => void;
  columnId: string;
  onColumnChange: (columnId: string) => void;
}

/** The short facts of a card, next to its texts. */
export function CardFields({ cardId, draft, onChange, columnId, onColumnChange }: CardFieldsProps) {
  const messages = useMessages();
  const { board } = useBoardInfo();
  return (
    <div className="grid grid-cols-1 content-start gap-4 max-sm:grid-cols-2 sm:order-last sm:border-l sm:border-rule sm:pl-6">
      <SelectField
        label={messages.column}
        value={columnId}
        options={board.columns.map(({ id, title }) => ({ value: id, label: title }))}
        onValueChange={onColumnChange}
      />
      <SelectField
        label={messages.assignee}
        value={draft.assigneeId ?? ''}
        options={[
          { value: '', label: messages.nobody },
          ...board.people.map(({ id, name }) => ({ value: id, label: name })),
        ]}
        onValueChange={(personId) => {
          onChange({ assigneeId: personId || null });
        }}
      />
      <SelectField
        label={messages.priority}
        value={draft.priority}
        options={PRIORITIES.map((value) => ({ value, label: messages.priorities[value] }))}
        onValueChange={(priority) => {
          onChange({ priority });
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
              onChange({ dueDate: event.target.value || null });
            }}
          />
        )}
      </Field>
      <div className="max-sm:col-span-2">
        <LabelPicker
          labels={board.labels}
          selected={draft.labelIds}
          onChange={(labelIds) => {
            onChange({ labelIds });
          }}
        />
      </div>
      <div className="max-sm:col-span-2">
        <DependencyPicker
          cardId={cardId}
          blockedBy={draft.blockedBy}
          onChange={(blockedBy) => {
            onChange({ blockedBy });
          }}
        />
      </div>
    </div>
  );
}
