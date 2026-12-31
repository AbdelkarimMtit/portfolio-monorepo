import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

const card = (page: Page, name: string) =>
  page.getByRole('button', { name: new RegExp(`^${name}`) });
const cardsIn = (page: Page, column: string) =>
  page.getByRole('region', { name: column }).getByRole('listitem');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(card(page, 'Move this card')).toBeVisible();
});

test('drags a card to another column and keeps it after a reload', async ({ page }) => {
  const from = await card(page, 'Move this card').boundingBox();
  const to = await card(page, 'Press 1, 2 and 3').boundingBox();
  if (!from || !to) throw new Error('The cards have no position');

  await page.mouse.move(from.x + 40, from.y + 10);
  await page.mouse.down();
  await page.mouse.move(to.x + 40, to.y + 4, { steps: 8 });
  await expect(page.getByTestId('drop-line')).toHaveCount(1);
  await page.mouse.up();

  await expect(cardsIn(page, 'In progress')).toHaveCount(4);
  await expect(cardsIn(page, 'In progress').nth(1)).toContainText('Move this card');
  await expect(page.getByRole('contentinfo')).toContainText('to In progress, 2 of 4');

  await page.reload();
  await expect(cardsIn(page, 'In progress').nth(1)).toContainText('Move this card');
});

test('works from first card to undo without a mouse', async ({ page }) => {
  await page.keyboard.press('n');
  await page.getByLabel('Title').fill('Buy paper');
  await page.keyboard.press('Enter');
  await expect(card(page, 'Buy paper')).toBeFocused();

  await page.keyboard.press('Shift+ArrowRight');
  await expect(cardsIn(page, 'In progress')).toHaveCount(4);
  await page.keyboard.press('x');
  await expect(card(page, 'Buy paper')).toHaveCount(0);
  await page.keyboard.press('Control+z');
  await expect(cardsIn(page, 'In progress')).toHaveCount(4);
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
  await expect(page.getByRole('combobox', { name: 'Board' }).getByRole('option')).toHaveCount(2);
});

test('shows in one tab what another one saved', async ({ page, context }) => {
  const other = await context.newPage();
  await other.goto('/');
  await card(other, 'Move this card').press('Delete');
  await expect(card(page, 'Move this card')).toHaveCount(0);
});
