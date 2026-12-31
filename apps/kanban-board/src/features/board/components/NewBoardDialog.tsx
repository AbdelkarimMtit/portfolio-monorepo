import { useState, type SubmitEvent } from 'react';
import { useMessages } from '@/shared/i18n';
import { Button, Dialog, Field, SelectField } from '@/shared/ui';
import { TITLE_MAX_LENGTH, titleSchema } from '../model/board';
import { TEMPLATE_NAMES, type TemplateName } from '../model/templates';

interface NewBoardDialogProps {
  onCreate: (name: string, template: TemplateName) => void;
  onClose: () => void;
}

export function NewBoardDialog({ onCreate, onClose }: NewBoardDialogProps) {
  const messages = useMessages();
  const [name, setName] = useState('');
  const [template, setTemplate] = useState<TemplateName>('basic');
  const [hasError, setHasError] = useState(false);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const result = titleSchema.safeParse(name);
    if (result.success) onCreate(result.data, template);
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
          value={template}
          options={TEMPLATE_NAMES.map((value) => ({ value, label: messages.templateNames[value] }))}
          onValueChange={setTemplate}
        />
        <div className="flex gap-2">
          <Button type="submit" tone="primary">
            {messages.save}
          </Button>
          <Button onClick={onClose}>{messages.cancel}</Button>
        </div>
      </form>
    </Dialog>
  );
}
