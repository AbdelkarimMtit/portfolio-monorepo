import { useId, type ReactNode } from 'react';

interface PanelProps {
  title: string;
  hint?: string;
  children: ReactNode;
}

export function Panel({ title, hint, children }: PanelProps) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-rule bg-raised p-4 shadow-card sm:p-5"
    >
      <header>
        <h2 id={headingId} className="text-base">
          {title}
        </h2>
        {hint && <p className="text-muted">{hint}</p>}
      </header>
      {children}
    </section>
  );
}
