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

test.describe('TS-CAT-028 – Auto-Code Generation', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-136 – Verify Training Code auto-generates from title characters', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('Fire Safety Annual Review');
    // Wait for auto-generated code
    await page.waitForTimeout(500);
    const code = await training.trainingCodeInput.inputValue();
    expect(code.length).toBeGreaterThan(0);
    // Code should be based on title (e.g., initials or formatted version)
    expect(code).toBeTruthy();
  });

  test('TC-137 – Verify Training Code updates when title changes', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.trainingNameInput.fill('First Title Here');
    await page.waitForTimeout(500);
    const code1 = await training.trainingCodeInput.inputValue();

    await training.trainingNameInput.fill('Second Different Title');
    await page.waitForTimeout(500);
    const code2 = await training.trainingCodeInput.inputValue();

    expect(code1).not.toEqual(code2);
  });

  test('TC-138 – Verify Training Code field is read-only (cannot be manually edited)', async ({ page }) => {
    const training = await openInternalForm(page);
    await expect(training.trainingCodeInput).toBeDisabled().or(expect(training.trainingCodeInput).toHaveAttribute('readonly', ''));
    // Attempt to type in the read-only field
    const originalValue = await training.trainingCodeInput.inputValue();
    await training.trainingCodeInput.fill('MANUAL_OVERRIDE').catch(() => {});
    const newValue = await training.trainingCodeInput.inputValue();
    expect(newValue).toEqual(originalValue);
  });
});
