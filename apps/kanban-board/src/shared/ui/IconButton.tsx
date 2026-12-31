import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Button } from './Button';

interface IconButtonProps extends Omit<ComponentProps<typeof Button>, 'children'> {
  icon: LucideIcon;
  /** What the button does, for screen readers and as a tooltip. */
  label: string;
}

export function IconButton({ icon: Icon, label, className = '', ...props }: IconButtonProps) {
  return (
    <Button
      tone="quiet"
      aria-label={label}
      title={label}
      className={`size-9 shrink-0 px-0! ${className}`}
      {...props}
    >
      <Icon aria-hidden="true" className="size-4.5" />
    </Button>
  );
}
