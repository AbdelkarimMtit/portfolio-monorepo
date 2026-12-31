import { useId, useState } from 'react';
import { useMessages } from '@/shared/i18n';
import { Button, CONTROL_CLASS } from '@/shared/ui';

interface AddLineProps {
  label: string;
  maxLength: number;
  onAdd: (text: string) => void;
}

/** One field that adds a line with Enter and is then ready for the next one. */
export function AddLine({ label, maxLength, onAdd }: AddLineProps) {
  const messages = useMessages();
  const id = useId();
  const [text, setText] = useState('');

  function add() {
    if (!text.trim()) return;
    onAdd(text.trim());
    setText('');
  }

  return (
    <div className="flex gap-2">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        value={text}
        placeholder={label}
        maxLength={maxLength}
        autoComplete="off"
        className={`${CONTROL_CLASS} placeholder:text-muted`}
        onChange={(event) => {
          setText(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          // The field sits inside a form that Enter would send.
          event.preventDefault();
          add();
        }}
      />
      <Button onClick={add}>{messages.add}</Button>
    </div>
  );
}
