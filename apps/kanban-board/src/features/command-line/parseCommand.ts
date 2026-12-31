import { isLaneKey, isViewName, type LaneKey, type ViewName } from '@/features/board';
import { isTheme, type Theme } from '@/features/preferences';
import { isLocale, type Locale } from '@/shared/i18n';

export const COMMAND_USAGES = {
  new: 'new <title>',
  column: 'column <title>',
  board: 'board <name>',
  view: 'view board|list|calendar|metrics',
  rows: 'rows person|priority|none',
  find: 'find [text]',
  undo: 'undo',
  redo: 'redo',
  lang: 'lang en|de',
  theme: 'theme system|dark|light',
  export: 'export',
  import: 'import',
  help: 'help',
} as const;

export type CommandName = keyof typeof COMMAND_USAGES;

export type Command =
  | { name: 'new' | 'column' | 'board'; title: string }
  | { name: 'view'; view: ViewName }
  | { name: 'rows'; laneKey: LaneKey | null }
  | { name: 'find'; text: string }
  | { name: 'lang'; locale: Locale }
  | { name: 'theme'; theme: Theme }
  | { name: 'undo' | 'redo' | 'export' | 'import' | 'help' };

export type ParsedCommand =
  | { ok: true; command: Command }
  | { ok: false; reason: 'unknown'; name: string }
  | { ok: false; reason: 'usage'; usage: string };

function isCommandName(name: string): name is CommandName {
  return Object.hasOwn(COMMAND_USAGES, name);
}

function buildCommand(name: CommandName, argument: string): Command | null {
  switch (name) {
    case 'new':
    case 'column':
    case 'board':
      return argument ? { name, title: argument } : null;
    case 'find':
      return { name, text: argument };
    case 'view':
      return isViewName(argument) ? { name, view: argument } : null;
    case 'rows':
      if (argument === 'none') return { name, laneKey: null };
      return isLaneKey(argument) ? { name, laneKey: argument } : null;
    case 'lang':
      return isLocale(argument) ? { name, locale: argument } : null;
    case 'theme':
      return isTheme(argument) ? { name, theme: argument } : null;
    default:
      return { name };
  }
}

/** Reads one line such as `new Write the report`. A leading colon is accepted. */
export function parseCommand(line: string): ParsedCommand {
  const text = line.trim().replace(/^:\s*/, '');
  const [word = ''] = text.split(/\s/, 1);
  const name = word.toLowerCase();
  if (!isCommandName(name)) return { ok: false, reason: 'unknown', name: word };

  const command = buildCommand(name, text.slice(word.length).trim());
  return command
    ? { ok: true, command }
    : { ok: false, reason: 'usage', usage: COMMAND_USAGES[name] };
}
