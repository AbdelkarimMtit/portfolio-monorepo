import { useId, useState, type Ref, type SubmitEvent } from 'react';
import { useMessages } from '@/shared/i18n';
import { COMMAND_SUGGESTIONS, parseCommand, type Command } from './parseCommand';

interface CommandLineProps {
  ref: Ref<HTMLInputElement>;
  onCommand: (command: Command) => void;
  onError: (text: string) => void;
  onLeave: () => void;
}

export function CommandLine({ ref, onCommand, onError, onLeave }: CommandLineProps) {
  const messages = useMessages();
  const listId = useId();
  const [line, setLine] = useState('');

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!line.trim()) return;
    const parsed = parseCommand(line);
    if (parsed.ok) {
      setLine('');
      onCommand(parsed.command);
    } else if (parsed.reason === 'unknown') {
      onError(messages.unknownCommand(parsed.name));
    } else {
      onError(messages.missingArgument(parsed.usage));
    }
  }

  return (
    <form onSubmit={submit} className="flex items-center">
      <span aria-hidden="true" className="pl-3 text-muted">
        :
      </span>
      <input
        ref={ref}
        list={listId}
        aria-label={messages.command}
        placeholder={messages.commandHint}
        value={line}
        onChange={(event) => {
          setLine(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return;
          setLine('');
          onLeave();
        }}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className="min-h-10 flex-1 bg-transparent px-2 placeholder:text-muted"
      />
      <datalist id={listId}>
        {COMMAND_SUGGESTIONS.map((suggestion) => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>
    </form>
  );
}
