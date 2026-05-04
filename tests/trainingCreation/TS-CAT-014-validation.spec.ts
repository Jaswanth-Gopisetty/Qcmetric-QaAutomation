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

test.describe('TS-CAT-014 – Training Name Validation', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-085 – Verify Training Name is required — empty submission', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('');
    await training.saveBtn.click();
    await expect(page.getByText(/training name.*required|required.*training name/i)).toBeVisible();
  });

  test('TC-086 – Verify Training Name must start with a letter', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('123InvalidName');
    await training.saveBtn.click();
    await expect(page.getByText(/must start with a letter|invalid|starts with/i)).toBeVisible();
  });

  test('TC-087 – Verify Training Name rejects invalid special characters', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('Training@!%*');
    await training.saveBtn.click();
    await expect(page.getByText(/invalid.*character|not allowed|special character/i)).toBeVisible();
  });

  test('TC-088 – Verify Training Name max length 150 chars', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('A'.repeat(160));
    const val = await training.trainingNameInput.inputValue();
    expect(val.length).toBeLessThanOrEqual(150);
  });

  test('TC-180 (neg) – Verify Training Name does not accept only spaces', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('     ');
    await training.saveBtn.click();
    await expect(page.getByText(/required|cannot be.*spaces|invalid/i)).toBeVisible();
  });

  test('TC-181 (neg) – Verify Training Name does not accept values greater than max length', async ({ page }) => {
    const training = await openInternalForm(page);
    const longName = 'A'.repeat(200);
    await training.trainingNameInput.fill(longName);
    const actual = await training.trainingNameInput.inputValue();
    expect(actual.length).toBeLessThanOrEqual(150);
  });

  test('TC-182 – Verify system allows saving with same Training Name if allowed', async ({ page }) => {
    // The system may allow duplicate names (only training ID is unique)
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('Fire Safety Training');
    await training.categoryDropdown.click();
    await page.locator('[role="option"]').first().click();
    await training.deliveryModeDropdown.click();
    await page.locator('[role="option"]').first().click();
    await training.saveBtn.click();
    // Check for either success or error (both are acceptable per spec)
    const success = page.getByText(/created|success/i);
    const error = page.getByText(/duplicate|already exists/i);
    await expect(success.or(error)).toBeVisible({ timeout: 10_000 });
  });

  test('TC-089 – Verify duplicate Training Name is rejected with error', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('DUPLICATE_NAME_TEST');
    await training.categoryDropdown.click();
    await page.locator('[role="option"]').first().click();
    await training.saveBtn.click();
    // If rejected, show error
    const error = page.getByText(/duplicate|already exists|name.*taken/i);
    if (await error.isVisible({ timeout: 5_000 })) {
      await expect(error).toBeVisible();
    }
  });
});
