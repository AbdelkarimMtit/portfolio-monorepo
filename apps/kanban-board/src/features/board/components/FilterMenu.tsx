import { DropdownMenu as Menu } from 'radix-ui';
import { useMessages } from '@/shared/i18n';
import { PRIORITIES, type Label } from '../model/board';
import { DUE_FILTERS, hasTerm, toggleTerm, type FilterTerm } from '../model/cardFilter';

interface FilterMenuProps {
  query: string;
  labels: Label[];
  onChange: (query: string) => void;
}

const ITEM =
  'flex min-h-8 cursor-pointer items-center gap-2 px-3 outline-none data-highlighted:bg-accent data-highlighted:text-on-accent';

/** Writes filter terms into the find field, so the mouse and the keyboard share one filter. */
export function FilterMenu({ query, labels, onChange }: FilterMenuProps) {
  const messages = useMessages();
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
      title: messages.labels,
      options: labels.map(({ name }) => ({ label: name, term: { field: 'label', value: name } })),
    },
  ];

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="min-h-10 border-l border-rule px-3 hover:bg-ink hover:text-ground">
        {messages.filter}
      </Menu.Trigger>
      <Menu.Content
        align="end"
        className="z-30 max-h-(--radix-dropdown-menu-content-available-height) min-w-56 overflow-y-auto border border-rule bg-raised pb-2"
      >
        {groups
          .filter(({ options }) => options.length > 0)
          .map(({ title, options }) => (
            <Menu.Group key={title}>
              <Menu.Label className="px-3 pt-2 text-muted">{title}</Menu.Label>
              {options.map(({ label, term }) => (
                <Menu.CheckboxItem
                  key={term.value}
                  className={ITEM}
                  checked={hasTerm(query, term)}
                  onCheckedChange={() => {
                    onChange(toggleTerm(query, term));
                  }}
                  onSelect={(event) => {
                    // Stays open, since people often pick more than one.
                    event.preventDefault();
                  }}
                >
                  <span aria-hidden="true">{hasTerm(query, term) ? '[x]' : '[ ]'}</span>
                  {label}
                </Menu.CheckboxItem>
              ))}
            </Menu.Group>
          ))}
        <Menu.Item
          className={`${ITEM} mt-2 border-t border-rule`}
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
