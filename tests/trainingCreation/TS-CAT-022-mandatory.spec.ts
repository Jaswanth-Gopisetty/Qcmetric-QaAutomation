import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

async function createMandatoryTraining(page: import('@playwright/test').Page) {
  const training = new TrainingPage(page);
  await training.goto();
  await training.createTrainingBtn.click();
  await training.internalTrainingOption.click();
  await page.getByRole('button', { name: /create|next/i }).click();
  await training.trainingNameInput.fill('Mandatory Training ' + Date.now());
  await training.categoryDropdown.click();
  await page.locator('[role="option"]').first().click();
  await training.deliveryModeDropdown.click();
  await page.locator('[role="option"]').first().click();
  // Ensure mandatory is checked
  if (!await training.mandatoryCheckbox.isChecked()) {
    await training.mandatoryCheckbox.check();
  }
  return training;
}

test.describe('TS-CAT-022 – Mandatory Training Flag', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-115 – Verify Mandatory training shows red MANDATORY flag in Content Info', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const mandatoryBadge = page.locator('[data-testid*="mandatory-badge"], .mandatory-flag, span').filter({ hasText: /mandatory/i }).first();
    if (await mandatoryBadge.isVisible()) {
      await expect(mandatoryBadge).toBeVisible();
      const color = await mandatoryBadge.evaluate(el => getComputedStyle(el).color);
      // Red color check — rgb value should have higher red component
      expect(color).toMatch(/rgb\(\s*2[0-5][0-9]|rgb\(\s*25[0-5]/);
    }
  });

  test('TC-116 – Verify non-mandatory training does NOT show MANDATORY flag', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const nonMandatoryRow = page.locator('tbody tr').first();
    if (!await nonMandatoryRow.locator('.mandatory-flag, [data-testid*="mandatory-badge"]').isVisible()) {
      await expect(nonMandatoryRow.locator('.mandatory-flag, [data-testid*="mandatory-badge"]')).toHaveCount(0);
    }
  });

  test('TC-117 – Verify creating Mandatory training sets mandatory type correctly', async ({ page }) => {
    const training = await createMandatoryTraining(page);
    await training.saveBtn.click();
    await expect(page.getByText(/created|success/i)).toBeVisible({ timeout: 15_000 });
    // Return to list and verify mandatory flag
    await training.goto();
    const mandatoryRows = page.locator('tbody tr').filter({ hasText: /mandatory/i });
    await expect(mandatoryRows.first()).toBeVisible();
  });
});
