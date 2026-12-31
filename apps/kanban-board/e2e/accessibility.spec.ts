import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const SCREENS: Record<string, (page: Page) => Promise<void>> = {
  board: async (page) => {
    await page.locator('[data-card-id]').first().focus();
  },
  rows: async (page) => {
    await page.getByRole('button', { name: 'Rows' }).click();
    await page.getByRole('menuitemradio', { name: 'By person' }).click();
    await expect(page.getByRole('menu')).toHaveCount(0);
  },
  list: (page) => page.keyboard.press('2'),
  calendar: (page) => page.keyboard.press('3'),
  metrics: (page) => page.keyboard.press('4'),
  card: (page) => page.locator('[data-card-id]').nth(1).click(),
  column: (page) => page.getByRole('button', { name: 'Edit column To do' }).click(),
  settings: async (page) => {
    const button = page.getByRole('button', { name: 'Board settings' });
    if (await button.isVisible()) {
      await button.click();
      return;
    }
    // A narrow screen has it in the menu.
    await page.getByRole('button', { name: 'More' }).click();
    await page.getByRole('menuitem', { name: 'Board settings' }).click();
  },
  commands: (page) => page.keyboard.press(':'),
  help: (page) => page.keyboard.press('?'),
  filter: (page) => page.getByRole('button', { name: 'Filter' }).click(),
};

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    // Colours are only final once a fade has ended, so there is none here.
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });

    for (const [name, open] of Object.entries(SCREENS)) {
      test(`${name} has no accessibility violations`, async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('[data-card-id]').first()).toBeVisible();
        await open(page);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map(({ id, nodes }) => [id, nodes[0]?.html])).toEqual([]);
      });
    }
  });
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('no screen is wider than the display', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-card-id]').first()).toBeVisible();
    for (const [name, open] of Object.entries(SCREENS)) {
      await open(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, name).toBe(0);
      await page.keyboard.press('Escape');
      await page.keyboard.press('1');
    }
  });
});
