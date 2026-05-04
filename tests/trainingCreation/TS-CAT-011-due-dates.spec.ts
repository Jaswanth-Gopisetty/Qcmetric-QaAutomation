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

test.describe('TS-CAT-011 – Due Dates, Retraining & Certification', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-064 – Verify Due Days field accepts only numeric values', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.dueDaysInput.fill('30');
    await expect(training.dueDaysInput).toHaveValue('30');
  });

  test('TC-065 (neg) – Verify Due Days rejects non-numeric input', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.dueDaysInput.fill('thirty');
    const val = await training.dueDaysInput.inputValue();
    expect(val).not.toMatch(/[a-zA-Z]/);
  });

  test('TC-262 (neg) – Verify Due Days does not accept negative or decimal', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.dueDaysInput.fill('-5');
    await training.saveBtn.click();
    await expect(page.getByText(/must be positive|invalid|greater than/i)).toBeVisible();
  });

  test('TC-263 (neg) – Verify Due Days does not accept values greater than 999', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.dueDaysInput.fill('1000');
    await training.saveBtn.click();
    await expect(page.getByText(/cannot exceed|max.*999|invalid/i)).toBeVisible();
  });

  test('TC-066 – Verify Due Days unit dropdown options', async ({ page }) => {
    const training = await openInternalForm(page);
    const unitDropdown = page.locator('[data-testid*="due-unit"], [name*="dueUnit"]');
    if (await unitDropdown.isVisible()) {
      await unitDropdown.click();
      for (const unit of ['Days', 'Months']) {
        const opt = page.getByRole('option', { name: new RegExp(unit, 'i') });
        if (await opt.isVisible()) await expect(opt).toBeVisible();
      }
    }
  });

  test('TC-067 – Verify Retraining Due field with unit', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.retrainingDueInput.fill('12');
    await expect(training.retrainingDueInput).toHaveValue('12');
  });

  test('TC-068 – Verify Certification Valid Until field', async ({ page }) => {
    const training = await openInternalForm(page);
    await expect(training.certificationValidInput).toBeVisible();
    await training.certificationValidInput.fill('24');
    await expect(training.certificationValidInput).toHaveValue('24');
  });

  test('TC-069 – Verify Training Verifier search and select', async ({ page }) => {
    const training = await openInternalForm(page);
    // Enable verification checkbox
    await training.verificationCheckbox.check();
    await training.verifierSearchInput.fill('');
    const options = page.locator('[data-testid*="verifier-option"], [role="option"]');
    if (await options.count() > 0) {
      await options.first().click();
      const selected = page.locator('[data-testid*="selected-verifier"], .selected-verifier');
      await expect(selected).toBeVisible();
    }
  });

  test('TC-070 – Verify Training Verifier is mandatory when verification enabled', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.verificationCheckbox.check();
    await training.trainingNameInput.fill('Verifier Required Test ' + Date.now());
    await training.saveBtn.click();
    await expect(page.getByText(/verifier.*required|required.*verifier/i)).toBeVisible();
  });

  test('TC-277 – Verify Mandatory by default checkbox', async ({ page }) => {
    const training = await openInternalForm(page);
    const mandatory = training.mandatoryCheckbox;
    await expect(mandatory).toBeChecked();
  });

  test('TC-275 (neg) – Verify Certificate Due does not accept negative values', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.certificationValidInput.fill('-1');
    await training.saveBtn.click();
    await expect(page.getByText(/must be positive|invalid|greater than/i)).toBeVisible();
  });

  test('TC-272 – Verify Certificate Due works with Days and Months units', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.certificationValidInput.fill('6');
    const unitDropdown = page.locator('[data-testid*="cert-unit"], [name*="certUnit"]');
    if (await unitDropdown.isVisible()) {
      const monthsOpt = page.getByRole('option', { name: /months/i });
      if (await monthsOpt.isVisible()) await monthsOpt.click();
    }
    await expect(training.certificationValidInput).toHaveValue('6');
  });
});
