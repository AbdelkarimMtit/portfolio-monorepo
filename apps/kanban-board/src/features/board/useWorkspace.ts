import { useEffect, useEffectEvent, useState } from 'react';
import { createHistory, record, redo, undo, type History } from './model/history';
import { workspaceReducer, type Workspace, type WorkspaceAction } from './model/workspace';
import type { WorkspaceStorage } from './storage/workspaceStorage';

type State =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'invalid'; stored: unknown }
  | { status: 'ready'; history: History<Workspace>; needsSave: boolean };

type ReadyState = Extract<State, { status: 'ready' }>;

export interface WorkspaceControls {
  workspace: Workspace;
  /** The states that undo and redo lead to, or null when there is none. */
  previous: Workspace | null;
  next: Workspace | null;
  apply: (action: WorkspaceAction) => void;
  undo: () => void;
  redo: () => void;
}

export type UseWorkspaceResult =
  | { status: 'loading' }
  | { status: 'failed'; retry: () => void }
  | { status: 'invalid'; stored: unknown; startAgain: () => void }
  | { status: 'ready'; saveFailed: boolean; controls: WorkspaceControls };

export function useWorkspace(
  storage: WorkspaceStorage,
  createFirstWorkspace: () => Workspace,
): UseWorkspaceResult {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);

  const startNew = (): ReadyState => ({
    status: 'ready',
    history: createHistory(createFirstWorkspace()),
    needsSave: true,
  });

  const read = useEffectEvent(async (): Promise<State> => {
    const result = await storage.load();
    switch (result.status) {
      case 'found':
        return { status: 'ready', history: createHistory(result.workspace), needsSave: false };
      case 'missing':
        return startNew();
      case 'invalid':
        return result;
    }
  });

  useEffect(() => {
    let isCurrent = true;
    const load = () => {
      void read()
        .catch((): State => ({ status: 'failed' }))
        .then((next) => {
          if (isCurrent) setState(next);
        });
    };
    load();
    // Another tab has saved. Its state is newer, so this one takes it over.
    const stop = storage.onOtherTabSave(load);
    return () => {
      isCurrent = false;
      stop();
    };
  }, [attempt, storage]);

  const unsaved = state.status === 'ready' && state.needsSave ? state.history.present : null;

  useEffect(() => {
    if (!unsaved) return;
    let isCurrent = true;
    const report = (failed: boolean) => {
      if (isCurrent) setSaveFailed(failed);
    };
    storage.save(unsaved).then(
      () => {
        report(false);
      },
      () => {
        report(true);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [unsaved, storage]);

  if (state.status === 'loading') return state;
  if (state.status === 'failed') {
    return {
      status: 'failed',
      retry: () => {
        setState({ status: 'loading' });
        setAttempt(attempt + 1);
      },
    };
  }
  if (state.status === 'invalid') {
    return {
      ...state,
      startAgain: () => {
        setState(startNew());
      },
    };
  }

  const change = (update: (history: History<Workspace>) => History<Workspace>) => {
    setState((latest) => {
      if (latest.status !== 'ready') return latest;
      const history = update(latest.history);
      return history === latest.history ? latest : { ...latest, history, needsSave: true };
    });
  };

  return {
    status: 'ready',
    saveFailed,
    controls: {
      workspace: state.history.present,
      previous: state.history.past.at(-1) ?? null,
      next: state.history.future[0] ?? null,
      apply: (action) => {
        change((history) => record(history, workspaceReducer(history.present, action)));
      },
      undo: () => {
        change(undo);
      },
      redo: () => {
        change(redo);
      },
    },
  };
}
