import type { ReactNode } from 'react';

interface StatusScreenProps {
  title: string;
  hint?: string;
  children?: ReactNode;
}

/** The whole page while there is no board to show. */
export function StatusScreen({ title, hint, children }: StatusScreenProps) {
  return (
    <main className="grid min-h-dvh place-content-center p-4">
      <div role="status">
        <h1 className="mb-1 text-xl">{title}</h1>
        {hint && <p className="max-w-prose text-muted">{hint}</p>}
      </div>
      {children && <div className="mt-4 flex flex-wrap gap-2">{children}</div>}
    </main>
  );
}
