import { useId, type ReactNode } from 'react';

export const CONTROL_CLASS =
  'min-h-8 w-full border border-rule bg-ground px-2 py-1 text-ink aria-invalid:border-alert';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string | null;
  children: (attributes: {
    id: string;
    className: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
  }) => ReactNode;
}

/** A label, its control and its hint or error, tied together for screen readers. */
export function Field({ label, hint, error = null, children }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="block text-muted">
        {label}
      </label>
      {children({
        id,
        className: CONTROL_CLASS,
        'aria-invalid': error !== null,
        'aria-describedby': note === undefined ? undefined : noteId,
      })}
      {note !== undefined && (
        <p id={noteId} className={error === null ? 'text-muted' : 'text-alert'}>
          {note}
        </p>
      )}
    </div>
  );
}
