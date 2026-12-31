/** Dependencies between cards, and templates. */
export const workflow = {
  dependencies: 'Dependencies',
  blocked: 'Blocked',
  blockedBy: 'Blocked by',
  isBlockedBy: (keys: string) => `Blocked by ${keys}`,
  chooseBlocker: 'Add a card',
  removeBlocker: (key: string) => `No longer blocked by ${key}`,
  blocks: 'Blocks',
  stillBlocked: (title: string, keys: string) => `“${title}” is done, but ${keys} is not`,

  template: 'Template',
  noTemplate: 'Empty card',
  saveCardAsTemplate: 'Save as template',
  saveBoardAsTemplate: 'Save as template',
  savedAsTemplate: 'Saved as template',
  deleteTemplate: 'Delete template',
  cardTemplates: 'Card templates',
  noCardTemplates: 'Open a card and save it as a template to see it here.',
};
