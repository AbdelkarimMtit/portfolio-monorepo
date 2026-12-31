import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { findSiteApps } from './apps.js';
import { renderIndex } from './render-index.js';

const ROOT = new URL('../', import.meta.url);
const SITE = new URL('site/', ROOT);

// Collects the finished build of each app. Run `pnpm build` first.
const apps = await findSiteApps();
await rm(SITE, { recursive: true, force: true });
await mkdir(SITE, { recursive: true });
await Promise.all(
  apps.map(({ name }) =>
    cp(new URL(`apps/${name}/dist/`, ROOT), new URL(`${name}/`, SITE), { recursive: true }),
  ),
);
await writeFile(new URL('index.html', SITE), renderIndex(apps));
