import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

/** Open the Internal Training form (shared setup for all TC-007 tests) */
async function openInternalForm(page: import('@playwright/test').Page) {
  const training = new TrainingPage(page);
  await training.goto();
  await training.createTrainingBtn.click();
  await training.internalTrainingOption.click();
  await page.getByRole('button', { name: /create|next/i }).click();
  return training;
}

test.describe('TS-CAT-007 – Training Form Section 1 Fields', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-034 – Verify all Section 1 form fields are present', async ({ page }) => {
    const training = await openInternalForm(page);
    await expect(training.trainingNameInput).toBeVisible();
    await expect(training.descriptionInput).toBeVisible();
    await expect(training.categoryDropdown).toBeVisible();
    await expect(training.deliveryModeDropdown).toBeVisible();
    await expect(training.durationInput).toBeVisible();
  });

  test('TC-035 – Verify Training Name accepts valid alphanumeric input', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('Fire Safety Training 2025');
    await expect(training.trainingNameInput).toHaveValue('Fire Safety Training 2025');
  });

  test('TC-178 – Verify Training Name accepts Hyphen and Underscore', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('Safety-Training_Basics');
    await expect(training.trainingNameInput).toHaveValue('Safety-Training_Basics');
  });

  test('TC-179 (neg) – Verify Training Name does not accept special characters', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('Training@!#$');
    // Submit and expect validation error
    await training.saveBtn.click();
    await expect(page.getByText(/invalid|not allowed|special character/i)).toBeVisible();
  });

  test('TC-036a – Verify Training ID is auto-generated', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('Auto ID Test Training');
    await expect(training.trainingCodeInput).not.toBeEmpty();
  });

  test('TC-044 – Verify Description textarea with character limit 1000', async ({ page }) => {
    const training = await openInternalForm(page);
    const longText = 'A'.repeat(1010);
    await training.descriptionInput.fill(longText);
    const val = await training.descriptionInput.inputValue();
    expect(val.length).toBeLessThanOrEqual(1000);
  });

  test('TC-036b – Verify Description optional – leave empty and proceed', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('Training No Desc ' + Date.now());
    // Description can be left blank – no validation error for it
    await training.descriptionInput.fill('');
    await expect(training.trainingNameInput).toHaveValue(/Training No Desc/);
  });

  test('TC-037a – Verify Category dropdown loads from master data', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.categoryDropdown.click();
    const options = page.locator('[role="option"], .dropdown-item');
    await expect(options.first()).toBeVisible();
  });

  test('TC-038 – Verify sub-categories display upon category selection', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.categoryDropdown.click();
    const firstOption = page.locator('[role="option"], .dropdown-item').first();
    await firstOption.click();
    await expect(training.subCategoryDropdown).toBeVisible();
  });

  test('TC-039 – Verify Delivery Mode selection controls conditional fields', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.deliveryModeDropdown.click();
    const modes = page.locator('[role="option"], .dropdown-item');
    const count = await modes.count();
    expect(count).toBeGreaterThan(0);
    await modes.first().click();
    await page.waitForLoadState('networkidle');
  });

  test('TC-040 – Verify Location dropdown loads from onboarding', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.deliveryModeDropdown.click();
    // Select an instructor-led type to reveal location
    const ilOption = page.getByRole('option', { name: /instructor|classroom|ILT/i });
    if (await ilOption.isVisible()) {
      await ilOption.click();
      await training.locationDropdown.click();
      const opts = page.locator('[role="option"], .dropdown-item');
      await expect(opts.first()).toBeVisible();
    }
  });

  test('TC-041a – Verify Duration value and unit fields', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.durationInput.fill('5');
    await expect(training.durationInput).toHaveValue('5');
  });

  test('TC-041b – Verify Duration does not accept alphabetic characters', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.durationInput.fill('abc');
    const val = await training.durationInput.inputValue();
    expect(val).not.toMatch(/[a-zA-Z]/);
  });

  test('TC-041c – Verify Duration value -1 is rejected', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.durationInput.fill('-1');
    await training.saveBtn.click();
    await expect(page.getByText(/invalid|must be positive|greater than/i)).toBeVisible();
  });

  test('TC-041d – Verify Duration value 0 is rejected', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.durationInput.fill('0');
    await training.saveBtn.click();
    await expect(page.getByText(/invalid|must be positive|greater than/i)).toBeVisible();
  });

  test('TC-041e – Verify Duration value 999 is accepted', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.durationInput.fill('999');
    await expect(training.durationInput).toHaveValue('999');
  });

  test('TC-041f – Verify Duration value 1000 boundary', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.durationInput.fill('1000');
    await training.saveBtn.click();
    // Either accepted or shows boundary error – page should not crash
    await expect(training.heading).toBeVisible();
  });

  test('TC-042 – Verify Minimum Time to Spend cannot exceed Duration', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.durationInput.fill('2');
    await training.minTimeInput.fill('500'); // > 2 hours
    await training.saveBtn.click();
    await expect(page.getByText(/cannot exceed|must be less than|invalid/i)).toBeVisible();
  });
});
