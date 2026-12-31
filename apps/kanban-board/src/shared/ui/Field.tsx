import { useId, type ReactNode } from 'react';

export const CONTROL_CLASS =
  'min-h-9 w-full min-w-0 rounded-lg border border-edge bg-raised px-2.5 py-1.5 text-ink max-sm:text-base aria-invalid:border-alert';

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
      <label htmlFor={id} className="mb-1 block font-medium text-muted">
        {label}
      </label>
      {children({
        id,
        className: CONTROL_CLASS,
        'aria-invalid': error !== null,
        'aria-describedby': note === undefined ? undefined : noteId,
      })}
      {note !== undefined && (
        <p id={noteId} className={`mt-1 ${error === null ? 'text-muted' : 'text-alert'}`}>
          {note}
        </p>
      )}
    </div>
  );
}
