import { Ellipsis, type LucideIcon } from 'lucide-react';
import { DropdownMenu as Menu } from 'radix-ui';
import { useMessages } from '@/shared/i18n';
import { IconButton, MENU_CLASS, MENU_ITEM_CLASS } from '@/shared/ui';

export interface MenuAction {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}

/** On a narrow screen, everything that the sidebar holds on a wide one. */
export function MoreMenu({ actions }: { actions: MenuAction[] }) {
  const messages = useMessages();
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>
        <IconButton icon={Ellipsis} label={messages.more} className="lg:hidden" />
      </Menu.Trigger>
      <Menu.Content align="end" sideOffset={6} className={MENU_CLASS}>
        {actions.map(({ icon: Icon, label, onClick }) => (
          <Menu.Item key={label} className={MENU_ITEM_CLASS} onSelect={onClick}>
            <Icon aria-hidden="true" className="size-4 text-muted" />
            {label}
          </Menu.Item>
        ))}
      </Menu.Content>
    </Menu.Root>
  );
}
