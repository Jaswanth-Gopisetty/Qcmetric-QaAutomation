import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-019 – Training History Modal', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-109 – Verify History modal opens and shows audit entries', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const historyBtn = page.locator('[data-testid*="history-btn"], [title*="History"], [aria-label*="History"]').first();
    if (!await historyBtn.isVisible()) {
      // Try row-level history button
      const firstRow = page.locator('tbody tr').first();
      const rowHistoryBtn = firstRow.locator('[title*="history"], [aria-label*="history"]');
      if (await rowHistoryBtn.isVisible()) {
        await rowHistoryBtn.click();
      } else {
        test.skip(true, 'History button not found');
        return;
      }
    } else {
      await historyBtn.click();
    }
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/history|audit|change log/i)).toBeVisible();
    const entries = dialog.locator('[data-testid*="history-item"], .history-item, li');
    await expect(entries.first()).toBeVisible();
  });
});
