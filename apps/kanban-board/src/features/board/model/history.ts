export const HISTORY_LIMIT = 100;

export interface History<State> {
  past: State[];
  present: State;
  future: State[];
}

export function createHistory<State>(present: State): History<State> {
  return { past: [], present, future: [] };
}

/** Records a new present. An unchanged state is not a step. */
export function record<State>(history: History<State>, next: State): History<State> {
  if (next === history.present) return history;
  return {
    past: [...history.past, history.present].slice(-HISTORY_LIMIT),
    present: next,
    future: [],
  };
}

export function undo<State>(history: History<State>): History<State> {
  const previous = history.past.at(-1);
  if (previous === undefined) return history;
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  };
}

export function redo<State>(history: History<State>): History<State> {
  const [next, ...future] = history.future;
  if (next === undefined) return history;
  return { past: [...history.past, history.present], present: next, future };
}
