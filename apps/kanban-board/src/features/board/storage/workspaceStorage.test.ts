import Dexie from 'dexie';
import { expect, it, vi } from 'vitest';
import { makeBoard } from '@/test/boards';
import { createWorkspace } from '../model/workspace';
import { createWorkspaceStorage } from './workspaceStorage';

const workspace = createWorkspace(makeBoard({ todo: ['a'] }));

it('gives back what was saved', async () => {
  const storage = createWorkspaceStorage('saved');
  expect(await storage.load()).toEqual({ status: 'missing' });
  await storage.save(workspace);
  expect(await storage.load()).toEqual({ status: 'found', workspace });
});

it('hands over stored data that it cannot read', async () => {
  const storage = createWorkspaceStorage('damaged');
  await storage.load();
  const database = await new Dexie('damaged').open();
  await database.table('workspaces').put({ version: 9 }, 'main');
  database.close();
  expect(await storage.load()).toEqual({ status: 'invalid', stored: { version: 9 } });
});

it('tells the other tabs about a save, until they stop listening', async () => {
  const [here, there] = [createWorkspaceStorage('tabs'), createWorkspaceStorage('tabs')];
  const onSave = vi.fn();
  const stop = there.onOtherTabSave(onSave);
  await here.save(workspace);
  await vi.waitFor(() => {
    expect(onSave).toHaveBeenCalledOnce();
  });
  stop();
  await here.save(workspace);
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(onSave).toHaveBeenCalledOnce();
});
