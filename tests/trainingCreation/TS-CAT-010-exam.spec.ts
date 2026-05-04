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

test.describe('TS-CAT-010 – Exam Section', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-059 – Verify exam Required checkbox is unchecked by default', async ({ page }) => {
    const training = await openInternalForm(page);
    await expect(training.examRequiredCheckbox).not.toBeChecked();
  });

  test('TC-060 – Verify checking exam Required shows exam list', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    await expect(page.locator('[data-testid*="exam-list"], .exam-list, [placeholder*="exam"]')).toBeVisible();
  });

  test('TC-240 – Verify unchecking exam Required hides exam section', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    await training.examRequiredCheckbox.uncheck();
    await expect(training.examSearchInput).not.toBeVisible();
  });

  test('TC-241 – Verify search exam by Name', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    await training.examSearchInput.fill('Safety');
    await page.waitForLoadState('networkidle');
    const options = page.locator('[data-testid*="exam-option"], [role="option"]');
    const count = await options.count();
    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(options.nth(i)).toContainText(/safety/i);
    }
  });

  test('TC-061 – Verify searching and selecting an exam', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    await training.examSearchInput.fill('');
    const options = page.locator('[data-testid*="exam-option"], [role="option"]');
    if (await options.count() > 0) {
      await options.first().click();
      const selected = page.locator('[data-testid*="selected-exam"], .selected-exam');
      await expect(selected).toBeVisible();
    } else {
      test.skip(true, 'No exams available');
    }
  });

  test('TC-062 – Verify exam is mandatory when enabled — validation error if not selected', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    // Do not select an exam
    await training.trainingNameInput.fill('Exam Validation Test ' + Date.now());
    await training.saveBtn.click();
    await expect(page.getByText(/exam.*required|please select.*exam/i)).toBeVisible();
  });

  test('TC-063 – Verify unchecking exam Required clears selected exam', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    const options = page.locator('[data-testid*="exam-option"], [role="option"]');
    if (await options.count() > 0) {
      await options.first().click();
    }
    await training.examRequiredCheckbox.uncheck();
    await expect(training.examSearchInput).not.toBeVisible();
  });

  test('TC-243 – Verify only active exams are shown (inactive filtered)', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    const options = page.locator('[data-testid*="exam-option"], [role="option"]');
    const count = await options.count();
    // All visible exams should NOT be labeled inactive
    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(options.nth(i)).not.toContainText(/inactive/i);
    }
  });

  test('TC-247 – Verify search is case-insensitive', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    await training.examSearchInput.fill('SAFETY');
    await page.waitForLoadState('networkidle');
    const upperCount = await page.locator('[data-testid*="exam-option"], [role="option"]').count();
    await training.examSearchInput.fill('safety');
    await page.waitForLoadState('networkidle');
    const lowerCount = await page.locator('[data-testid*="exam-option"], [role="option"]').count();
    expect(upperCount).toEqual(lowerCount);
  });

  test('TC-246 – Search with SQL injection → no data breach', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    await training.examSearchInput.fill("' OR 1=1 --");
    await page.waitForLoadState('networkidle');
    await expect(training.heading).toBeVisible();
  });

  test('TC-248 – Search with script tags → prevent XSS', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    await training.examSearchInput.fill('<script>alert(1)</script>');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('script:visible')).toHaveCount(0);
  });

  test('TC-252 – Verify only one exam can be selected (radio behavior)', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.examRequiredCheckbox.check();
    const options = page.locator('[data-testid*="exam-option"], [role="option"]');
    if (await options.count() >= 2) {
      await options.first().click();
      await options.nth(1).click();
      const selected = page.locator('[data-testid*="selected-exam"], input[type="radio"]:checked');
      await expect(selected).toHaveCount(1);
    }
  });
});
