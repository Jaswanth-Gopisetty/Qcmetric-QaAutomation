import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-018 – Deactivate Training', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-108 – Verify deactivating an active training', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const activeRow = page.locator('tbody tr').filter({ hasText: /active/i }).first();
    if (!await activeRow.isVisible()) {
      test.skip(true, 'No active training available');
      return;
    }
    const name = await activeRow.locator('td').nth(1).textContent();
    await training.clickInactivate(name ?? '');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    // Fill e-signature or credentials if required
    const passwordInput = dialog.locator('input[type="password"]');
    if (await passwordInput.isVisible()) {
      await passwordInput.fill('Password@123');
    }
    const confirmBtn = dialog.getByRole('button', { name: /confirm|deactivate|inactivate/i });
    await confirmBtn.click();
    await expect(page.getByText(/inactivated|deactivated|success/i)).toBeVisible({ timeout: 15_000 });
  });

  test('TC-316 – Verify deactivate button is enabled for active training', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const activeRow = page.locator('tbody tr').filter({ hasText: /active/i }).first();
    if (!await activeRow.isVisible()) {
      test.skip(true, 'No active training available');
      return;
    }
    const inactivateBtn = activeRow.getByTitle(/inactivate|deactivate/i);
    await expect(inactivateBtn).toBeVisible();
    await expect(inactivateBtn).toBeEnabled();
  });

  test('TC-317 (neg) – Verify failed credentials during deactivation', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const activeRow = page.locator('tbody tr').filter({ hasText: /active/i }).first();
    if (!await activeRow.isVisible()) {
      test.skip(true, 'No active training available');
      return;
    }
    const name = await activeRow.locator('td').nth(1).textContent();
    await training.clickInactivate(name ?? '');
    const dialog = page.getByRole('dialog');
    const passwordInput = dialog.locator('input[type="password"]');
    if (await passwordInput.isVisible()) {
      await passwordInput.fill('WrongPassword123');
      const confirmBtn = dialog.getByRole('button', { name: /confirm|deactivate|inactivate/i });
      await confirmBtn.click();
      await expect(page.getByText(/invalid.*credential|incorrect.*password|failed/i)).toBeVisible();
    } else {
      test.skip(true, 'Password field not shown');
    }
  });

  test('TC-318 (neg) – Verify multiple failed attempts blocked', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const activeRow = page.locator('tbody tr').filter({ hasText: /active/i }).first();
    if (!await activeRow.isVisible()) {
      test.skip(true, 'No active training available');
      return;
    }
    const name = await activeRow.locator('td').nth(1).textContent();
    await training.clickInactivate(name ?? '');
    const dialog = page.getByRole('dialog');
    const passwordInput = dialog.locator('input[type="password"]');
    if (await passwordInput.isVisible()) {
      for (let i = 0; i < 3; i++) {
        await passwordInput.fill('WrongPassword' + i);
        const confirmBtn = dialog.getByRole('button', { name: /confirm|deactivate|inactivate/i });
        await confirmBtn.click();
      }
      await expect(page.getByText(/locked|too many.*attempts|blocked/i)).toBeVisible({ timeout: 10_000 });
    } else {
      test.skip(true, 'Password field not shown');
    }
  });
});
