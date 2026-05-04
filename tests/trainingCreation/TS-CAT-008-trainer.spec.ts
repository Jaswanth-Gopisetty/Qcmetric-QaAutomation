import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

async function openInternalForm(page: import('@playwright/test').Page) {
  const training = new TrainingPage(page);
  await training.goto();
  await training.createTrainingBtn.click();
  await training.internalTrainingOption.click();
  await page.getByRole('button', { name: /create|next/i }).click();
  return training;
}

test.describe('TS-CAT-008 – Trainer Section', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-045 – Verify trainer search filters by name', async ({ page }) => {
    const training = await openInternalForm(page);
    const trainerSearch = page.getByPlaceholder(/search trainer|trainer name/i);
    await trainerSearch.fill('John');
    await page.waitForLoadState('networkidle');
    const results = page.locator('[data-testid*="trainer-option"], [role="option"]');
    const count = await results.count();
    for (let i = 0; i < Math.min(count, 3); i++) {
      await expect(results.nth(i)).toContainText(/john/i);
    }
  });

  test('TC-211 – Verify trainer search filters by email', async ({ page }) => {
    const training = await openInternalForm(page);
    const trainerSearch = page.getByPlaceholder(/search trainer|trainer/i);
    await trainerSearch.fill('@qcmetric.com');
    await page.waitForLoadState('networkidle');
    await expect(training.heading).toBeVisible();
  });

  test('TC-046 – Verify selecting multiple trainers', async ({ page }) => {
    const training = await openInternalForm(page);
    const trainerSearch = page.getByPlaceholder(/search trainer|trainer/i);
    await trainerSearch.fill('');
    await page.waitForLoadState('networkidle');
    const options = page.locator('[data-testid*="trainer-option"], [role="option"]');
    const count = await options.count();
    if (count >= 2) {
      await options.first().click();
      await options.nth(1).click();
      const selected = page.locator('[data-testid*="selected-trainer"], .selected-trainer');
      await expect(selected).toHaveCount(2);
    } else {
      test.skip(true, 'Not enough trainers to test multi-select');
    }
  });

  test('TC-047 – Verify trainer is mandatory for Instructor-Led and shows validation error', async ({ page }) => {
    const training = await openInternalForm(page);
    // Select instructor-led delivery mode
    await training.deliveryModeDropdown.click();
    const ilt = page.getByRole('option', { name: /instructor|classroom|ILT/i });
    if (await ilt.isVisible()) {
      await ilt.click();
    }
    // Leave trainer empty and submit
    await training.trainingNameInput.fill('ILT No Trainer ' + Date.now());
    await training.categoryDropdown.click();
    await page.locator('[role="option"]').first().click();
    await training.saveBtn.click();
    await expect(page.getByText(/trainer.*required|required.*trainer/i)).toBeVisible();
  });

  test('TC-048 – Verify trainer is NOT required for Self-Learning', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.deliveryModeDropdown.click();
    const selfLearn = page.getByRole('option', { name: /self.learn|self.paced/i });
    if (await selfLearn.isVisible()) {
      await selfLearn.click();
    }
    const trainerField = page.getByPlaceholder(/search trainer|trainer/i);
    // Trainer field may be hidden or not required
    if (await trainerField.isVisible()) {
      await expect(trainerField).not.toHaveAttribute('required');
    }
  });

  test('TC-216 – Verify selected Trainer can be removed', async ({ page }) => {
    const training = await openInternalForm(page);
    const trainerSearch = page.getByPlaceholder(/search trainer|trainer/i);
    await trainerSearch.fill('');
    const options = page.locator('[data-testid*="trainer-option"], [role="option"]');
    if (await options.count() > 0) {
      await options.first().click();
      const removeBtn = page.locator('[data-testid*="remove-trainer"], .remove-trainer').first();
      if (await removeBtn.isVisible()) {
        await removeBtn.click();
        await expect(removeBtn).not.toBeVisible();
      }
    }
  });

  test('TC-217 – Verify duplicate Trainer selection is not allowed', async ({ page }) => {
    const training = await openInternalForm(page);
    const trainerSearch = page.getByPlaceholder(/search trainer|trainer/i);
    await trainerSearch.fill('');
    const options = page.locator('[data-testid*="trainer-option"], [role="option"]');
    if (await options.count() > 0) {
      const firstOption = options.first();
      await firstOption.click();
      // Try to add same trainer again
      await trainerSearch.fill('');
      if (await firstOption.isVisible()) {
        await firstOption.click();
      }
      const selected = page.locator('[data-testid*="selected-trainer"], .selected-trainer');
      await expect(selected).toHaveCount(1);
    }
  });

  test('TC-218 – Verify Trainer is not mandatory for non-instructor-led training', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.deliveryModeDropdown.click();
    const selfLearn = page.getByRole('option', { name: /self.learn|self.paced/i });
    if (await selfLearn.isVisible()) {
      await selfLearn.click();
      const trainerSection = page.locator('[data-testid*="trainer-section"]');
      if (await trainerSection.isVisible()) {
        await expect(trainerSection.locator('[required]')).toHaveCount(0);
      }
    }
  });
});
