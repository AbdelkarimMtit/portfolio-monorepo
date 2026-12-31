import { useState, type SubmitEvent } from 'react';
import { useMessages } from '@/shared/i18n';
import { Button, Dialog, Field, SelectField } from '@/shared/ui';
import { TITLE_MAX_LENGTH, titleSchema, type Board } from '../model/board';
import { TEMPLATE_NAMES, type TemplateName } from '../model/templates';

interface NewBoardDialogProps {
  /** The ones people have saved, next to those the app brings. */
  templates: Board[];
  onCreate: (name: string, template: TemplateName | Board) => void;
  onDeleteTemplate: (templateId: string) => void;
  onClose: () => void;
}

export function NewBoardDialog({
  templates,
  onCreate,
  onDeleteTemplate,
  onClose,
}: NewBoardDialogProps) {
  const messages = useMessages();
  const [name, setName] = useState('');
  const [choice, setChoice] = useState('basic');
  const [hasError, setHasError] = useState(false);
  const saved = templates.find(({ id }) => id === choice);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const result = titleSchema.safeParse(name);
    if (result.success)
      onCreate(result.data, saved ?? TEMPLATE_NAMES.find((known) => known === choice) ?? 'basic');
    else setHasError(true);
  }

  return (
    <Dialog title={messages.newBoard} onClose={onClose}>
      <form noValidate onSubmit={submit} className="grid gap-4">
        <Field label={messages.name} error={hasError ? messages.titleRequired : null}>
          {(attributes) => (
            <input
              {...attributes}
              required
              maxLength={TITLE_MAX_LENGTH}
              value={name}
              autoComplete="off"
              onChange={(event) => {
                setName(event.target.value);
              }}
            />
          )}
        </Field>
        <SelectField
          label={messages.startWith}
          value={choice}
          options={[
            ...TEMPLATE_NAMES.map((value) => ({
              value,
              label: messages.templateNames[value],
            })),
            ...templates.map((template) => ({ value: template.id, label: template.name })),
          ]}
          onValueChange={setChoice}
        />
        <div className="flex gap-2">
          <Button type="submit" tone="primary">
            {messages.save}
          </Button>
          <Button onClick={onClose}>{messages.cancel}</Button>
          {saved && (
            <Button
              tone="danger"
              className="ml-auto"
              onClick={() => {
                onDeleteTemplate(saved.id);
                setChoice('basic');
              }}
            >
              {messages.workflow.deleteTemplate}
            </Button>
          )}
        </div>
      </form>
    </Dialog>
  );
}
