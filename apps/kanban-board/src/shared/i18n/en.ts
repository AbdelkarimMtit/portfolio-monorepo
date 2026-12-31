interface TemplateTexts {
  columns: string[];
  labels: { name: string; tone: 'red' | 'orange' | 'green' | 'teal' | 'blue' | 'violet' }[];
}

interface StarterCard {
  title: string;
  description: string;
  checklist?: string[];
}

export const en = {
  appName: 'Kanban',
  loading: 'Loading the board',
  loadError: 'The browser did not open its storage',
  loadErrorHint: 'Private windows and full disks can cause this. Nothing was changed.',
  retry: 'Try again',
  invalidBoard: 'The saved board cannot be read',
  invalidBoardHint: 'Download a copy before you start again. Starting again replaces it.',
  downloadCopy: 'Download copy',
  startAgain: 'Start again',
  saveError: 'Not saved: the browser refused to store the board',

  find: 'Find',
  filter: 'Filter',
  clearFilter: 'Show all cards',
  due: 'Due',
  dueFilters: { overdue: 'Overdue', today: 'Today', week: 'Next 7 days', none: 'No date' },
  undo: 'Undo',
  redo: 'Redo',
  newCard: 'New card',
  newColumn: 'New column',
  help: 'Keys and settings',

  board: 'Board',
  newBoard: 'New board',
  boardSettings: 'Board settings',
  name: 'Name',
  startWith: 'Start with',
  templateNames: { basic: 'Three steps', software: 'Software project', empty: 'No columns' },
  exportBoard: 'Export',
  importBoard: 'Import',
  deleteBoard: 'Delete board',
  lastBoard: 'The last board cannot be deleted',
  file: 'File',

  view: 'View',
  views: { board: 'Board', list: 'List', calendar: 'Calendar' },
  sortedBy: (column: string) => `Sort by ${column}`,
  key: 'Key',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  today: 'Today',
  withoutDate: (count: number) =>
    count === 1 ? '1 card has no due date' : `${count} cards have no due date`,
  newCardOn: (day: string) => `New card due ${day}`,

  emptyBoard: 'No columns yet',
  emptyBoardHint: 'Columns are the steps your work goes through.',
  emptyColumn: 'No cards',
  noMatches: 'No matches',
  cardCount: (shown: number, total: number) =>
    shown === total ? String(total) : `${shown} of ${total}`,
  limitOf: (limit: number) => `limit ${limit}`,
  overLimit: 'over the limit',
  editColumn: (title: string) => `Edit column ${title}`,
  newCardIn: (title: string) => `New card in ${title}`,

  title: 'Title',
  description: 'Description',
  priority: 'Priority',
  priorities: { low: 'Low', normal: 'Normal', high: 'High', urgent: 'Urgent' },
  dueDate: 'Due date',
  dueOn: (day: string) => `due ${day}`,
  overdue: (day: string) => `overdue since ${day}`,
  column: 'Column',
  status: 'Status',
  limit: 'Card limit',
  limitHint: 'Leave empty for no limit.',
  limitInvalid: 'Enter a whole number from 1 to 99',
  columnIsDone: 'Cards here are finished',
  moveLeft: 'Move left',
  moveRight: 'Move right',
  titleRequired: 'Enter a title',
  save: 'Save',
  cancel: 'Cancel',
  close: 'Close',
  add: 'Add',
  delete: 'Delete',
  deleteItem: (name: string) => `Delete ${name}`,
  archive: 'Archive',
  restore: 'Restore',
  restoreItem: (name: string) => `Restore ${name}`,
  unsaved: 'You have changes that are not saved',
  discard: 'Discard',
  keepEditing: 'Keep editing',
  deleteColumn: (cards: number) => {
    if (cards === 0) return 'Delete column';
    return cards === 1 ? 'Delete column and 1 card' : `Delete column and ${cards} cards`;
  },

  labels: 'Labels',
  noLabels: 'This board has no labels. Add some in the board settings.',
  newLabel: 'New label',
  colour: 'Colour',
  tones: {
    red: 'Red',
    orange: 'Orange',
    green: 'Green',
    teal: 'Teal',
    blue: 'Blue',
    violet: 'Violet',
  },
  checklist: 'Checklist',
  newItem: 'New item',
  itemText: 'Text of the item',
  checklistProgress: (done: number, total: number) => `${done}/${total} done`,
  comments: 'Comments',
  newComment: 'New comment',
  commentCount: (count: number) => (count === 1 ? '1 comment' : `${count} comments`),
  activity: 'History',
  activities: {
    created: 'Created',
    edited: 'Edited',
    archived: 'Archived',
    restored: 'Restored',
  },
  activityMoved: (from: string, to: string) => `Moved from ${from} to ${to}`,
  archivedCards: 'Archived cards',
  noArchivedCards: 'No archived cards',

  created: (title: string) => `Created “${title}”`,
  saved: (title: string) => `Saved “${title}”`,
  deleted: (title: string) => `Deleted “${title}”`,
  moved: (title: string, column: string, position: number, total: number) =>
    `Moved “${title}” to ${column}, ${position} of ${total}`,
  archived: (title: string) => `Archived “${title}”`,
  restored: (title: string) => `Restored “${title}”`,
  dated: (title: string, day: string) => `“${title}” is now due ${day}`,
  limitExceeded: (column: string, limit: number) => `${column} is over its limit of ${limit}`,

  undone: 'Undone',
  redone: 'Redone',
  nothingToUndo: 'Nothing to undo',
  nothingToRedo: 'Nothing to redo',
  exported: 'Board exported',
  imported: 'Board imported',
  importInvalid: 'That file is not a board exported from here',
  needsColumn: 'Create a column first',

  command: 'Command',
  commandHint: 'new Write the report',
  unknownBoard: (name: string) => `No board is called ${name}`,
  unknownCommand: (name: string) => `Unknown command: ${name}`,
  missingArgument: (usage: string) => `Usage: ${usage}`,
  commands: 'Commands',
  commandUsages: {
    new: 'Create a card in the current column',
    column: 'Create a column',
    board: 'Open another board',
    view: 'Change the view',
    find: 'Show matching cards, or all without text',
    undo: 'Take back the last change',
    redo: 'Repeat the change taken back',
    lang: 'Change the language',
    theme: 'Change the colours',
    export: 'Download the board as a file',
    import: 'Open an exported board',
    help: 'Show this list',
  },

  keys: 'Keys',
  keyDescriptions: {
    navigate: 'Move the cursor',
    move: 'Move the card, or its date in the calendar',
    open: 'Open the card',
    new: 'New card',
    archive: 'Archive the card',
    delete: 'Delete the card',
    view: 'Board, list, calendar',
    undo: 'Undo',
    redo: 'Redo',
    find: 'Find',
    command: 'Command line',
    help: 'This list',
  },
  settings: 'Settings',
  language: 'Language',
  theme: 'Theme',
  themes: { system: 'System', dark: 'Dark', light: 'Light' },
  singleKeys: 'Single-letter keys',
  singleKeysHint: 'Turn off if you use speech input. Arrow keys and Ctrl+Z keep working.',

  templates: {
    basic: {
      columns: ['To do', 'In progress', 'Done'],
      labels: [
        { name: 'Important', tone: 'red' },
        { name: 'Idea', tone: 'violet' },
      ],
    },
    software: {
      columns: ['Backlog', 'Next', 'In progress', 'In review', 'Done'],
      labels: [
        { name: 'Bug', tone: 'red' },
        { name: 'Feature', tone: 'teal' },
        { name: 'Chore', tone: 'orange' },
      ],
    },
    empty: { columns: [], labels: [] },
  } as Record<'basic' | 'software' | 'empty', TemplateTexts>,

  starter: {
    name: 'First steps',
    cards: {
      move: {
        title: 'Move this card with Shift and the arrow keys',
        description: 'Or drag it with the mouse.',
      },
      open: {
        title: 'Open a card with Enter',
        description: 'Everything about the task is inside.',
        checklist: ['Set a due date', 'Pick a label', 'Write a comment'],
      },
      write: {
        title: 'Press n to write a card',
        description: 'It lands in the column of the cursor.',
      },
      command: {
        title: 'Press : and type a command',
        description: 'Try new Write the report, or theme dark.',
      },
      filter: {
        title: 'Press / and type due:overdue',
        description:
          'Only this card stays. Escape clears the field. The filter menu writes the same words.',
      },
      view: {
        title: 'Press 1, 2 and 3 to change the view',
        description: 'Board, list and calendar show the same cards.',
      },
      remove: {
        title: 'Press x to delete, u to undo',
        description: 'The last 100 changes can be undone.',
      },
      keys: { title: 'Press ? to see every key', description: 'Language and theme are there too.' },
    } as Record<
      'move' | 'open' | 'write' | 'command' | 'filter' | 'view' | 'remove' | 'keys',
      StarterCard
    >,
  },
};

export type Messages = typeof en;
