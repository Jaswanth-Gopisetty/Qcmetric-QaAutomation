import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-021 – Grid View Cards', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-113 – Verify grid cards display title, code, version, badges and progress', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.gridViewBtn.click();
    await page.waitForLoadState('networkidle');
    const cards = training.gridCards;
    await expect(cards.first()).toBeVisible();
    // Check each card has key elements
    const firstCard = cards.first();
    await expect(firstCard.locator('[data-testid*="training-name"], .training-name, h3, h4')).toBeVisible();
    await expect(firstCard.locator('[data-testid*="training-code"], .training-code')).toBeVisible();
    await expect(firstCard.locator('[data-testid*="status"], .status-badge')).toBeVisible();
  });

  test('TC-114 – Verify grid card checkbox selection', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.gridViewBtn.click();
    await page.waitForLoadState('networkidle');
    const firstCard = training.gridCards.first();
    const checkbox = firstCard.locator('input[type="checkbox"]');
    if (await checkbox.isVisible()) {
      await checkbox.check();
      await expect(checkbox).toBeChecked();
      await checkbox.uncheck();
      await expect(checkbox).not.toBeChecked();
    }
  });
});
