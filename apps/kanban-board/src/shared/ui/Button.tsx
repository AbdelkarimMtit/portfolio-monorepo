import type { ComponentProps } from 'react';

type ButtonProps = ComponentProps<'button'> & { tone?: 'plain' | 'primary' | 'danger' };

const TONES = {
  plain: 'border-rule text-ink hover:bg-ink hover:text-ground',
  primary: 'border-ink bg-ink text-ground hover:bg-ground hover:text-ink',
  danger: 'border-alert text-alert hover:bg-alert hover:text-ground',
};

export function Button({ tone = 'plain', className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`min-h-8 border px-3 disabled:pointer-events-none disabled:border-dashed disabled:text-muted ${TONES[tone]} ${className}`}
      {...props}
    />
  );
}
