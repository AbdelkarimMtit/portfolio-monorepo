import type { workflow as english } from './workflow.en';

export const workflow: typeof english = {
  dependencies: 'Abhängigkeiten',
  blocked: 'Blockiert',
  blockedBy: 'Blockiert durch',
  isBlockedBy: (keys) => `Blockiert durch ${keys}`,
  chooseBlocker: 'Karte hinzufügen',
  removeBlocker: (key) => `Nicht mehr blockiert durch ${key}`,
  blocks: 'Blockiert selbst',
  stillBlocked: (title, keys) => `„${title}“ ist fertig, ${keys} aber noch nicht`,

  template: 'Vorlage',
  noTemplate: 'Leere Karte',
  saveCardAsTemplate: 'Als Vorlage speichern',
  saveBoardAsTemplate: 'Als Vorlage speichern',
  savedAsTemplate: 'Als Vorlage gespeichert',
  deleteTemplate: 'Vorlage löschen',
  cardTemplates: 'Kartenvorlagen',
  noCardTemplates: 'Öffne eine Karte und speichere sie als Vorlage, dann erscheint sie hier.',
};
