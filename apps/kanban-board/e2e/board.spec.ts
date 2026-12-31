import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';

const card = (page: Page, name: string) =>
  page.getByRole('button', { name: new RegExp(`^${name}`) });
const cardsIn = (page: Page, column: string) =>
  page.getByRole('region', { name: column }).getByRole('listitem');

async function drag(page: Page, from: Locator, to: Locator) {
  const start = await from.boundingBox();
  const end = await to.boundingBox();
  if (!start || !end) throw new Error('The cards have no position');
  await page.mouse.move(start.x + 40, start.y + 10);
  await page.mouse.down();
  await page.mouse.move(end.x + 40, end.y + 4, { steps: 8 });
  await expect(page.getByTestId('drop-line')).toHaveCount(1);
  await page.mouse.up();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(card(page, 'Compress all images')).toBeVisible();
});

test('drags a card to another column and keeps it after a reload', async ({ page }) => {
  await drag(page, card(page, 'Compress all images'), card(page, 'Build the contact form'));

  await expect(cardsIn(page, 'In progress')).toHaveCount(3);
  await expect(cardsIn(page, 'In progress').nth(1)).toContainText('Compress all images');
  await expect(page.getByRole('contentinfo')).toContainText('to In progress, 2 of 3');

  await page.reload();
  await expect(cardsIn(page, 'In progress').nth(1)).toContainText('Compress all images');
});

test('works from first card to undo without a mouse', async ({ page }) => {
  await page.keyboard.press('n');
  await page.getByLabel('Title').fill('Buy paper');
  await page.keyboard.press('Enter');
  await expect(card(page, 'Buy paper')).toBeFocused();

  await page.keyboard.press('Shift+ArrowRight');
  await expect(cardsIn(page, 'In progress')).toHaveCount(3);
  await page.keyboard.press('x');
  await expect(card(page, 'Buy paper')).toHaveCount(0);
  await page.keyboard.press('Control+z');
  await expect(cardsIn(page, 'In progress')).toHaveCount(3);
});

test('finds the overdue card and shows the same filter in every view', async ({ page }) => {
  await page.keyboard.press('/');
  await page.keyboard.type('due:overdue');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-card-id]')).toHaveCount(1);
  await page.keyboard.press('2');
  await expect(page.getByRole('row')).toHaveCount(2);
  await page.reload();
  await expect(page.getByRole('row')).toHaveCount(2);
});

test('exports a board and imports it again', async ({ page }) => {
  await page.getByRole('button', { name: 'Board settings' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export' }).click();
  const file = await (await download).path();

  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await (
    await chooser
  ).setFiles({
    name: 'board.json',
    mimeType: 'application/json',
    buffer: await readFile(file),
  });
  await expect(page.getByRole('contentinfo')).toContainText('Board imported');
  await expect(
    page.getByRole('navigation').getByRole('button', { name: /^Website relaunch/ }),
  ).toHaveCount(2);
});

test('shows in one tab what another one saved', async ({ page, context }) => {
  const other = await context.newPage();
  await other.goto('/');
  await card(other, 'Compress all images').press('Delete');
  await expect(card(page, 'Compress all images')).toHaveCount(0);
});

test('hands a card to someone else by dragging it to their row', async ({ page }) => {
  // Tall enough to show all rows at once.
  await page.setViewportSize({ width: 1280, height: 1400 });
  await page.goto('/?rows=person');
  const rowOf = (name: string) => page.getByRole('region', { name: new RegExp(`^${name}`) });
  await drag(
    page,
    card(page, 'Menu closes too early'),
    rowOf('Ben Kurz').getByRole('button', { name: 'New card in In progress' }),
  );
  await expect(rowOf('Ben Kurz')).toContainText('Menu closes too early');

  await page.keyboard.press('Control+z');
  await expect(rowOf('Mia Lang')).toContainText('Menu closes too early');
});
