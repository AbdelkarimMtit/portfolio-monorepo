import Dexie, { type Table } from 'dexie';
import { workspaceSchema, type Workspace } from '../model/workspace';

const KEY = 'main';

export type LoadResult =
  | { status: 'found'; workspace: Workspace }
  | { status: 'missing' }
  /** Something is stored, but it cannot be read. It is handed over so the user can keep a copy. */
  | { status: 'invalid'; stored: unknown };

export interface WorkspaceStorage {
  load: () => Promise<LoadResult>;
  save: (workspace: Workspace) => Promise<void>;
  /** Calls back when another tab has saved. Returns the way to stop. */
  onOtherTabSave: (callback: () => void) => () => void;
}

/** Keeps the boards in IndexedDB and checks them on the way back. */
export function createWorkspaceStorage(name = 'kanban-board'): WorkspaceStorage {
  const database = new Dexie(name);
  database.version(1).stores({ workspaces: '' });
  const workspaces: Table<unknown, string> = database.table('workspaces');
  const channel = new BroadcastChannel(name);

  return {
    async load() {
      const stored = await workspaces.get(KEY);
      if (stored === undefined) return { status: 'missing' };
      const result = workspaceSchema.safeParse(stored);
      return result.success
        ? { status: 'found', workspace: result.data }
        : { status: 'invalid', stored };
    },
    async save(workspace) {
      await workspaces.put(workspace, KEY);
      channel.postMessage('saved');
    },
    onOtherTabSave(callback) {
      channel.addEventListener('message', callback);
      return () => {
        channel.removeEventListener('message', callback);
      };
    },
  };
}
