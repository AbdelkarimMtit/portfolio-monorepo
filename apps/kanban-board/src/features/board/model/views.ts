export const VIEW_NAMES = ['board', 'list', 'calendar', 'metrics'] as const;
export type ViewName = (typeof VIEW_NAMES)[number];

export function isViewName(value: string): value is ViewName {
  return VIEW_NAMES.some((name) => name === value);
}
