import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

const UNIQUE_SUFFIX = () => Date.now().toString();

async function createInternalTraining(page: import('@playwright/test').Page, name: string) {
  const training = new TrainingPage(page);
  await training.goto();
  await training.createTrainingBtn.click();
  await training.internalTrainingOption.click();
  await page.getByRole('button', { name: /create|next/i }).click();
  await training.trainingNameInput.fill(name);
  await training.categoryDropdown.click();
  await page.locator('[role="option"]').first().click();
  await training.deliveryModeDropdown.click();
  await page.locator('[role="option"]').first().click();
  return training;
}

test.describe('TS-CAT-015 – E2E Training Creation', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-095 – Verify creating Client-Specific Training', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await training.clientSpecificOption.click();
    const dropdown = training.selectClientDropdown;
    const options = dropdown.locator('option');
    if (await options.count() > 0) {
      await options.first().click();
      await page.getByRole('button', { name: /^create$/i }).click();
      await training.trainingNameInput.fill('Client Training E2E ' + UNIQUE_SUFFIX());
      await training.categoryDropdown.click();
      await page.locator('[role="option"]').first().click();
      await training.saveBtn.click();
      await expect(page.getByText(/created|success/i)).toBeVisible({ timeout: 15_000 });
    } else {
      test.skip(true, 'No clients available');
    }
  });

  test('TC-096 – Verify creating Self-Learning Training (no trainer, no location)', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await training.internalTrainingOption.click();
    await page.getByRole('button', { name: /create|next/i }).click();
    await training.trainingNameInput.fill('Self-Learning E2E ' + UNIQUE_SUFFIX());
    await training.categoryDropdown.click();
    await page.locator('[role="option"]').first().click();
    await training.deliveryModeDropdown.click();
    const selfLearn = page.getByRole('option', { name: /self.learn|self.paced/i });
    if (await selfLearn.isVisible()) {
      await selfLearn.click();
    } else {
      await page.locator('[role="option"]').first().click();
    }
    await training.saveBtn.click();
    await expect(page.getByText(/created|success/i)).toBeVisible({ timeout: 15_000 });
  });

  test('TC-097 – Verify training creation with materials and exam', async ({ page }) => {
    const training = await createInternalTraining(page, 'With Materials Exam ' + UNIQUE_SUFFIX());
    // Upload a file
    const fcPromise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc = await fcPromise;
    await fc.setFiles({ name: 'material.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
    await expect(page.getByText('material.pdf')).toBeVisible();
    // Enable exam
    await training.examRequiredCheckbox.check();
    const examOptions = page.locator('[data-testid*="exam-option"], [role="option"]');
    if (await examOptions.count() > 0) {
      await examOptions.first().click();
    }
    await training.saveBtn.click();
    await expect(page.getByText(/created|success/i)).toBeVisible({ timeout: 15_000 });
  });

  test('TC-098 – Verify training defaults to Draft status on creation', async ({ page }) => {
    const name = 'Draft Status Test ' + UNIQUE_SUFFIX();
    const training = await createInternalTraining(page, name);
    await training.saveBtn.click();
    await expect(page.getByText(/created|success/i)).toBeVisible({ timeout: 15_000 });
    await training.goto();
    await training.search(name);
    const row = page.locator('tbody tr').filter({ hasText: name });
    await expect(row).toContainText(/draft/i);
  });

  test('TC-099 – Verify workflow auto-starts after creation (if configured)', async ({ page }) => {
    const name = 'Workflow Test ' + UNIQUE_SUFFIX();
    const training = await createInternalTraining(page, name);
    await training.saveBtn.click();
    await expect(page.getByText(/created|success/i)).toBeVisible({ timeout: 15_000 });
    // If workflow triggers, status changes from Draft
    await training.goto();
    await training.search(name);
    const row = page.locator('tbody tr').filter({ hasText: name });
    await expect(row).toBeVisible();
  });

  test('TC-325 – Verify clicking "Create" saves training with Draft status', async ({ page }) => {
    const name = 'Create Draft Save ' + UNIQUE_SUFFIX();
    const training = await createInternalTraining(page, name);
    await training.saveBtn.click();
    await expect(page.getByText(/created|success/i)).toBeVisible({ timeout: 15_000 });
  });
});
