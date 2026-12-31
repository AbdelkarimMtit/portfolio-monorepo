import { readdir, readFile } from 'node:fs/promises';

const APPS = new URL('../apps/', import.meta.url);

/**
 * Every app that has a page to show. An app joins the site by adding this to its package.json:
 * `"portfolio": { "title": "...", "summary": "...", "order": 1 }`
 */
export async function findSiteApps() {
  const folders = (await readdir(APPS, { withFileTypes: true })).filter((entry) =>
    entry.isDirectory(),
  );
  const packages = await Promise.all(
    folders.map(async ({ name }) => ({
      name,
      ...JSON.parse(await readFile(new URL(`${name}/package.json`, APPS), 'utf8')).portfolio,
    })),
  );
  return packages.filter((app) => app.title).sort((a, b) => a.order - b.order);
}
