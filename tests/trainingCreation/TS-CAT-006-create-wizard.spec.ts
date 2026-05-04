import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-006 – Create Training Wizard (Type Selection)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-029 – Verify Create Training wizard opens with type selection', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await expect(page.getByText(/internal training|client.specific|select training type/i)).toBeVisible();
  });

  test('TC-168 – Verify Internal and External Training options displayed', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await expect(page.getByText(/internal training/i)).toBeVisible();
    await expect(page.getByText(/client.specific|external/i)).toBeVisible();
  });

  test('TC-030a – Verify selecting Internal Training shows standard form', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await training.internalTrainingOption.click();
    await page.getByRole('button', { name: /create|next/i }).click();
    await expect(training.trainingNameInput).toBeVisible();
  });

  test('TC-030b – Verify create Training UI fields', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await training.internalTrainingOption.click();
    await page.getByRole('button', { name: /create|next/i }).click();
    await expect(training.trainingNameInput).toBeVisible();
    await expect(training.categoryDropdown).toBeVisible();
    await expect(training.deliveryModeDropdown).toBeVisible();
  });

  test('TC-031 – Verify selecting Client-Specific Training shows client dropdown', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await training.clientSpecificOption.click();
    await expect(training.selectClientDropdown).toBeVisible();
  });

  test('TC-169 – Verify single client selection only (no multi-select)', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await training.clientSpecificOption.click();
    const dropdown = training.selectClientDropdown;
    const isMultiple = await dropdown.getAttribute('multiple');
    expect(isMultiple).toBeNull();
  });

  test('TC-032 – Select a client and verify "Create Training" button is visible', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await training.clientSpecificOption.click();
    const dropdown = training.selectClientDropdown;
    const options = dropdown.locator('option');
    const count = await options.count();
    if (count > 0) {
      await options.first().click();
      await expect(page.getByRole('button', { name: /create/i })).toBeVisible();
    } else {
      test.skip(true, 'No clients configured');
    }
  });

  test('TC-177 – Verify Create button is disabled when no client is selected', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await training.clientSpecificOption.click();
    const createBtn = page.getByRole('button', { name: /^create$/i });
    await expect(createBtn).toBeDisabled();
  });
});
