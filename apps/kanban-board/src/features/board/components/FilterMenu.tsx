import { Check, ListFilter } from 'lucide-react';
import { DropdownMenu as Menu } from 'radix-ui';
import { useMessages } from '@/shared/i18n';
import { Button, MENU_CLASS, MENU_ITEM_CLASS } from '@/shared/ui';
import { PRIORITIES } from '../model/board';
import {
  DUE_FILTERS,
  BLOCKED,
  hasTerm,
  NOBODY,
  toggleTerm,
  type FilterTerm,
} from '../model/cardFilter';
import { useBoardInfo } from './BoardInfo';

interface FilterMenuProps {
  query: string;
  onChange: (query: string) => void;
}

/** Writes filter terms into the find field, so the mouse and the keyboard share one filter. */
export function FilterMenu({ query, onChange }: FilterMenuProps) {
  const messages = useMessages();
  const { board } = useBoardInfo();
  const groups: { title: string; options: { label: string; term: FilterTerm }[] }[] = [
    {
      title: messages.priority,
      options: PRIORITIES.map((value) => ({
        label: messages.priorities[value],
        term: { field: 'priority', value },
      })),
    },
    {
      title: messages.due,
      options: DUE_FILTERS.map((value) => ({
        label: messages.dueFilters[value],
        term: { field: 'due', value },
      })),
    },
    {
      title: messages.workflow.dependencies,
      options: [{ label: messages.workflow.blocked, term: { field: 'is', value: BLOCKED } }],
    },
    {
      title: messages.assignee,
      options:
        board.people.length > 0
          ? [...board.people, { name: NOBODY }].map(({ name }) => ({
              label: name === NOBODY ? messages.nobody : name,
              term: { field: 'person', value: name },
            }))
          : [],
    },
    {
      title: messages.labels,
      options: board.labels.map(({ name }) => ({
        label: name,
        term: { field: 'label', value: name },
      })),
    },
  ];

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>
        <Button>
          <ListFilter aria-hidden="true" className="size-4" />
          {messages.filter}
        </Button>
      </Menu.Trigger>
      <Menu.Content align="end" sideOffset={6} className={MENU_CLASS}>
        {groups
          .filter(({ options }) => options.length > 0)
          .map(({ title, options }) => (
            <Menu.Group key={title}>
              <Menu.Label className="px-2.5 pt-2 pb-1 text-xs font-semibold text-muted">
                {title}
              </Menu.Label>
              {options.map(({ label, term }) => (
                <Menu.CheckboxItem
                  key={term.value}
                  className={MENU_ITEM_CLASS}
                  checked={hasTerm(query, term)}
                  onCheckedChange={() => {
                    onChange(toggleTerm(query, term));
                  }}
                  onSelect={(event) => {
                    // Stays open, since people often pick more than one.
                    event.preventDefault();
                  }}
                >
                  <Check
                    aria-hidden="true"
                    className={`size-4 text-accent ${hasTerm(query, term) ? '' : 'invisible'}`}
                  />
                  {label}
                </Menu.CheckboxItem>
              ))}
            </Menu.Group>
          ))}
        <Menu.Item
          className={`${MENU_ITEM_CLASS} mt-1.5 text-muted`}
          onSelect={() => {
            onChange('');
          }}
        >
          {messages.clearFilter}
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  );
}
