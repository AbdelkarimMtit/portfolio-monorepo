import { Check, Rows3 } from 'lucide-react';
import { DropdownMenu as Menu } from 'radix-ui';
import { useMessages } from '@/shared/i18n';
import { Button, MENU_CLASS, MENU_ITEM_CLASS } from '@/shared/ui';
import { LANE_KEYS, type LaneKey } from '../model/lanes';

interface LaneMenuProps {
  laneKey: LaneKey | null;
  onChange: (laneKey: LaneKey | null) => void;
}

/** Chooses what divides the board into rows. */
export function LaneMenu({ laneKey, onChange }: LaneMenuProps) {
  const messages = useMessages();
  const options = [null, ...LANE_KEYS];
  const nameOf = (key: LaneKey | null) => messages.laneNames[key ?? 'none'];
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>
        <Button className="max-sm:size-9 max-sm:px-0!">
          <Rows3 aria-hidden="true" className="size-4 shrink-0" />
          <span className="max-sm:sr-only">
            {laneKey ? `${messages.lanes}: ${nameOf(laneKey)}` : messages.lanes}
          </span>
        </Button>
      </Menu.Trigger>
      <Menu.Content align="end" sideOffset={6} className={MENU_CLASS}>
        <Menu.RadioGroup value={laneKey ?? ''}>
          {options.map((key) => (
            <Menu.RadioItem
              key={key}
              value={key ?? ''}
              className={MENU_ITEM_CLASS}
              onSelect={() => {
                onChange(key);
              }}
            >
              <Check
                aria-hidden="true"
                className={`size-4 text-accent ${key === laneKey ? '' : 'invisible'}`}
              />
              {nameOf(key)}
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  );
}
