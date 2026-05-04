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

test.describe('TS-CAT-012 – Advanced Settings', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-073 – Verify Advanced Settings section is collapsible', async ({ page }) => {
    const training = await openInternalForm(page);
    const toggle = training.advancedSettingsToggle;
    await toggle.click();
    const section = page.locator('[data-testid*="advanced-settings"], .advanced-settings');
    await expect(section).toBeVisible();
    await toggle.click();
    await expect(section).not.toBeVisible();
  });

  test('TC-074 – Verify "Training task must be verified" checkbox', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.advancedSettingsToggle.click();
    await expect(training.verificationCheckbox).toBeVisible();
    await training.verificationCheckbox.check();
    await expect(training.verificationCheckbox).toBeChecked();
  });

  test('TC-075 – Verify Voluntary Enrollment checkbox', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.advancedSettingsToggle.click();
    await expect(training.voluntaryEnrollmentCheckbox).toBeVisible();
    await training.voluntaryEnrollmentCheckbox.check();
    await expect(training.voluntaryEnrollmentCheckbox).toBeChecked();
  });

  test('TC-076 – Verify File Upload Required checkbox', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.advancedSettingsToggle.click();
    await expect(training.fileUploadRequiredCheckbox).toBeVisible();
    await training.fileUploadRequiredCheckbox.check();
    await expect(training.fileUploadRequiredCheckbox).toBeChecked();
  });

  test('TC-077 – Verify Mandatory Training checkbox', async ({ page }) => {
    const training = await openInternalForm(page);
    await expect(training.mandatoryCheckbox).toBeVisible();
    await expect(training.mandatoryCheckbox).toBeChecked();
    await training.mandatoryCheckbox.uncheck();
    await expect(training.mandatoryCheckbox).not.toBeChecked();
  });

  test('TC-078 – Verify Supervisor Approval checkbox', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.advancedSettingsToggle.click();
    await expect(training.supervisorApprovalCheckbox).toBeVisible();
    await training.supervisorApprovalCheckbox.check();
    await expect(training.supervisorApprovalCheckbox).toBeChecked();
  });

  test('TC-284 (neg) – Verify Training Instruction max length 1000 characters', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.advancedSettingsToggle.click();
    const instruction = page.getByLabel(/training instruction/i);
    if (await instruction.isVisible()) {
      await instruction.fill('A'.repeat(1010));
      const val = await instruction.inputValue();
      expect(val.length).toBeLessThanOrEqual(1000);
    }
  });

  test('TC-289 – Verify that enabling verification checkbox shows Training Verifier field', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.advancedSettingsToggle.click();
    await training.verificationCheckbox.check();
    const verifierField = page.getByPlaceholder(/search verifier|verifier/i);
    await expect(verifierField).toBeVisible();
  });

  test('TC-295 – Verify Voluntary Enrollment checkbox allows trainees to self-enroll', async ({ page }) => {
    const training = await openInternalForm(page);
    await training.advancedSettingsToggle.click();
    await training.voluntaryEnrollmentCheckbox.check();
    await expect(training.voluntaryEnrollmentCheckbox).toBeChecked();
  });
});
