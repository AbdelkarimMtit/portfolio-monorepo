import { useRef, useState, type SubmitEvent } from 'react';
import { useMessages } from '@/shared/i18n';
import { Button, Dialog, Field } from '@/shared/ui';
import { COMMAND_USAGES, parseCommand, type Command, type CommandName } from './parseCommand';

interface CommandDialogProps {
  onCommand: (command: Command) => void;
  onClose: () => void;
}

/** One line that does everything the buttons do. The list below it narrows while typing. */
export function CommandDialog({ onCommand, onClose }: CommandDialogProps) {
  const messages = useMessages();
  const inputRef = useRef<HTMLInputElement>(null);
  const [line, setLine] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [word = ''] = line.trim().toLowerCase().split(/\s/, 1);
  const names = (Object.keys(COMMAND_USAGES) as CommandName[]).filter((name) =>
    name.startsWith(word),
  );

  function run(text: string) {
    const parsed = parseCommand(text);
    if (parsed.ok) onCommand(parsed.command);
    else if (parsed.reason === 'unknown') setError(messages.unknownCommand(parsed.name));
    else setError(messages.missingArgument(parsed.usage));
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (line.trim()) run(line);
  }

  function choose(name: CommandName) {
    if (parseCommand(name).ok) {
      run(name);
      return;
    }
    // This one needs more words, so it waits for them in the field.
    setLine(`${name} `);
    setError(null);
    inputRef.current?.focus();
  }

  return (
    <Dialog title={messages.command} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-3">
        <Field label={messages.commandLabel} error={error}>
          {(attributes) => (
            <input
              {...attributes}
              ref={inputRef}
              placeholder={messages.commandHint}
              value={line}
              onChange={(event) => {
                setLine(event.target.value);
                setError(null);
              }}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className={`${attributes.className} placeholder:text-muted`}
            />
          )}
        </Field>
        <ul className="grid gap-0.5">
          {names.map((name) => (
            <li key={name}>
              <Button
                tone="quiet"
                className="w-full justify-start"
                onClick={() => {
                  choose(name);
                }}
              >
                <code className="w-20 shrink-0 text-left font-mono text-ink">{name}</code>
                <span className="truncate font-normal">{messages.commandUsages[name]}</span>
              </Button>
            </li>
          ))}
        </ul>
      </form>
    </Dialog>
  );
}
