import type { ComponentProps } from 'react';

type ButtonProps = ComponentProps<'button'> & {
  tone?: 'plain' | 'quiet' | 'primary' | 'danger';
};

const TONES = {
  plain: 'border-rule bg-raised text-ink shadow-card hover:bg-hover',
  quiet: 'border-transparent text-muted hover:bg-hover hover:text-ink',
  primary: 'border-transparent bg-accent text-on-accent shadow-card hover:bg-accent-strong',
  danger: 'border-transparent text-alert hover:bg-alert hover:text-raised',
};

export function Button({ tone = 'plain', className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border px-3 font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:text-muted aria-disabled:cursor-default aria-disabled:text-muted aria-disabled:opacity-60 aria-disabled:hover:bg-transparent ${TONES[tone]} ${className}`}
      {...props}
    />
  );
}
