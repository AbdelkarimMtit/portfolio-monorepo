import { X } from 'lucide-react';
import { useState } from 'react';
import { useMessages } from '@/shared/i18n';
import { Button, Dialog, Field, IconButton } from '@/shared/ui';
import { getCardKey, TITLE_MAX_LENGTH, titleSchema, type Label, type Person } from '../model/board';
import { useBoardInfo } from './BoardInfo';
import { LabelMark } from './LabelMark';
import { PersonMark } from './PersonMark';
import { TagEditor } from './TagEditor';

interface BoardSettingsDialogProps {
  isLastBoard: boolean;
  onRename: (name: string) => void;
  onSaveLabel: (label: Label) => void;
  onDeleteLabel: (labelId: string) => void;
  onSavePerson: (person: Person) => void;
  onDeletePerson: (personId: string) => void;
  onRestoreCard: (cardId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onExport: () => void;
  onImport: () => void;
  onDelete: () => void;
  onClose: () => void;
}

/** Everything about a board that is not a card. Each change counts at once and can be undone. */
export function BoardSettingsDialog({
  isLastBoard,
  onRename,
  onSaveLabel,
  onDeleteLabel,
  onSavePerson,
  onDeletePerson,
  onRestoreCard,
  onDeleteCard,
  onExport,
  onImport,
  onDelete,
  onClose,
}: BoardSettingsDialogProps) {
  const messages = useMessages();
  const { board } = useBoardInfo();
  const [name, setName] = useState(board.name);
  const nameResult = titleSchema.safeParse(name);

  function rename() {
    if (nameResult.success) onRename(nameResult.data);
  }

  return (
    <Dialog
      title={messages.boardSettings}
      onClose={() => {
        // Escape closes the dialog without a blur, so a name still in the field is taken here.
        rename();
        onClose();
      }}
    >
      <div className="grid gap-6">
        <Field label={messages.name} error={nameResult.success ? null : messages.titleRequired}>
          {(attributes) => (
            <input
              {...attributes}
              value={name}
              maxLength={TITLE_MAX_LENGTH}
              autoComplete="off"
              onChange={(event) => {
                setName(event.target.value);
              }}
              onBlur={rename}
              onKeyDown={(event) => {
                if (event.key === 'Enter') rename();
              }}
            />
          )}
        </Field>
        <TagEditor
          title={messages.people}
          newLabel={messages.newPerson}
          tags={board.people}
          renderTag={(person) => <PersonMark person={person} />}
          onSave={onSavePerson}
          onDelete={onDeletePerson}
        />
        <TagEditor
          title={messages.labels}
          newLabel={messages.newLabel}
          tags={board.labels}
          renderTag={(label) => <LabelMark label={label} />}
          onSave={onSaveLabel}
          onDelete={onDeleteLabel}
        />
        <section className="grid gap-2">
          <h3>{messages.archivedCards}</h3>
          {board.archive.length === 0 && <p className="text-muted">{messages.noArchivedCards}</p>}
          {board.archive
            .flatMap(({ cardId }) => board.cards[cardId] ?? [])
            .map((card) => (
              <div key={card.id} className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate">
                  <span className="text-muted">{getCardKey(board, card)}</span> {card.title}
                </span>
                <Button
                  aria-label={messages.restoreItem(card.title)}
                  onClick={() => {
                    onRestoreCard(card.id);
                  }}
                >
                  {messages.restore}
                </Button>
                <IconButton
                  icon={X}
                  label={messages.deleteItem(card.title)}
                  onClick={() => {
                    onDeleteCard(card.id);
                  }}
                />
              </div>
            ))}
        </section>
        <section className="grid gap-2">
          <h3>{messages.file}</h3>
          <div className="flex flex-wrap gap-2">
            <Button onClick={onExport}>{messages.exportBoard}</Button>
            <Button onClick={onImport}>{messages.importBoard}</Button>
            <Button tone="danger" className="sm:ml-auto" disabled={isLastBoard} onClick={onDelete}>
              {messages.deleteBoard}
            </Button>
          </div>
          {isLastBoard && <p className="text-muted">{messages.lastBoard}</p>}
        </section>
      </div>
    </Dialog>
  );
}
