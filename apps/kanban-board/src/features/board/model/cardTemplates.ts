import type { CardDraft, CardTemplate } from './board';

const EMPTY: CardTemplate['values'] = {
  title: '',
  description: '',
  priority: 'normal',
  labelIds: [],
  checklist: [],
};

/** Keeps what is worth repeating. People, dates and comments belong to one card only. */
export function makeCardTemplate(draft: CardDraft): CardTemplate {
  const { title, description, priority, labelIds, checklist } = draft;
  return {
    id: crypto.randomUUID(),
    name: title,
    values: {
      title,
      description,
      priority,
      labelIds,
      checklist: checklist.map((item) => ({ ...item, isDone: false })),
    },
  };
}

/** Fills a draft from a template, or empties those parts again without one. */
export function applyCardTemplate(draft: CardDraft, template: CardTemplate | undefined): CardDraft {
  const { title, checklist, ...values } = template?.values ?? EMPTY;
  return {
    ...draft,
    ...values,
    title: title || draft.title,
    checklist: checklist.map((item) => ({ ...item, id: crypto.randomUUID() })),
  };
}
