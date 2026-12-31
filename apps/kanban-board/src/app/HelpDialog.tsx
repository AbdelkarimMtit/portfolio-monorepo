import { useId } from 'react';
import { COMMAND_USAGES, type CommandName } from '@/features/command-line';
import { THEMES, type ChangePreferences, type Preferences } from '@/features/preferences';
import { LOCALE_NAMES, LOCALES, useMessages, type Messages } from '@/shared/i18n';
import { Dialog, SelectField } from '@/shared/ui';

const KEYS: [keyof Messages['keyDescriptions'], string][] = [
  ['navigate', '← ↓ ↑ →  h j k l'],
  ['move', 'Shift + ← ↓ ↑ →'],
  ['open', 'Enter'],
  ['new', 'n'],
  ['archive', 'a'],
  ['delete', 'x  Del'],
  ['undo', 'u  Ctrl+Z'],
  ['redo', 'r  Ctrl+Y'],
  ['view', '1  2  3  4'],
  ['find', '/'],
  ['command', ':  Ctrl+K'],
  ['help', '?'],
];

const COMMANDS = Object.entries(COMMAND_USAGES) as [CommandName, string][];

function TermList({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <section>
      <h3 className="mb-2">{title}</h3>
      <dl className="grid gap-1.5">
        {items.map(([term, description]) => (
          <div
            key={term}
            className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-4"
          >
            <dt className="flex flex-wrap gap-1">
              {term.split('  ').map((part) => (
                <kbd
                  key={part}
                  className="rounded-md border border-rule bg-ground px-1.5 py-0.5 font-mono text-xs"
                >
                  {part}
                </kbd>
              ))}
            </dt>
            <dd className="text-muted">{description}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

interface HelpDialogProps {
  preferences: Preferences;
  onChange: ChangePreferences;
  onClose: () => void;
}

export function HelpDialog({ preferences, onChange, onClose }: HelpDialogProps) {
  const messages = useMessages();
  const hintId = useId();
  return (
    <Dialog title={messages.help} onClose={onClose}>
      <div className="grid gap-6">
        <section className="grid gap-4 sm:grid-cols-2">
          <h3 className="sr-only">{messages.settings}</h3>
          <SelectField
            label={messages.language}
            value={preferences.locale}
            options={LOCALES.map((value) => ({ value, label: LOCALE_NAMES[value] }))}
            onValueChange={(locale) => {
              onChange({ locale });
            }}
          />
          <SelectField
            label={messages.theme}
            value={preferences.theme}
            options={THEMES.map((value) => ({ value, label: messages.themes[value] }))}
            onValueChange={(theme) => {
              onChange({ theme });
            }}
          />
          <div className="sm:col-span-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4.5 accent-accent"
                checked={preferences.singleKeys}
                aria-describedby={hintId}
                onChange={({ target }) => {
                  onChange({ singleKeys: target.checked });
                }}
              />
              {messages.singleKeys}
            </label>
            <p id={hintId} className="text-muted">
              {messages.singleKeysHint}
            </p>
          </div>
        </section>
        <TermList
          title={messages.keys}
          items={KEYS.map(([name, keys]) => [keys, messages.keyDescriptions[name]])}
        />
        <TermList
          title={messages.commands}
          items={COMMANDS.map(([name, usage]) => [usage, messages.commandUsages[name]])}
        />
      </div>
    </Dialog>
  );
}
