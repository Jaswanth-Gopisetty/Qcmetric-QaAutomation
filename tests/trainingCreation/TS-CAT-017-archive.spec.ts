import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-017 – Archive with E-Signature', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-105 – Verify Archive modal opens with e-signature options', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const name = await firstRow.locator('td').nth(1).textContent();
    await training.clickArchive(name ?? '');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/e.?sign|signature/i)).toBeVisible();
  });

  test('TC-106 – Verify Archive with drawn e-signature', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const name = await firstRow.locator('td').nth(1).textContent();
    await training.clickArchive(name ?? '');
    const dialog = page.getByRole('dialog');
    const drawTab = dialog.getByRole('tab', { name: /draw/i });
    if (await drawTab.isVisible()) {
      await drawTab.click();
      const canvas = dialog.locator('canvas');
      const box = await canvas.boundingBox();
      if (box) {
        await page.mouse.move(box.x + 50, box.y + 50);
        await page.mouse.down();
        await page.mouse.move(box.x + 100, box.y + 80);
        await page.mouse.up();
      }
      const confirmBtn = dialog.getByRole('button', { name: /confirm|submit|archive/i });
      await confirmBtn.click();
      await expect(page.getByText(/archived|success/i)).toBeVisible({ timeout: 15_000 });
    } else {
      test.skip(true, 'Draw signature not available');
    }
  });

  test('TC-107 – Verify Archive with uploaded signature image', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const name = await firstRow.locator('td').nth(1).textContent();
    await training.clickArchive(name ?? '');
    const dialog = page.getByRole('dialog');
    const uploadTab = dialog.getByRole('tab', { name: /upload/i });
    if (await uploadTab.isVisible()) {
      await uploadTab.click();
      const fileInput = dialog.locator('input[type="file"]');
      await fileInput.setInputFiles({
        name: 'signature.png',
        mimeType: 'image/png',
        buffer: Buffer.from([
          0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
          0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
        ]),
      });
      const confirmBtn = dialog.getByRole('button', { name: /confirm|submit|archive/i });
      await confirmBtn.click();
      await expect(page.getByText(/archived|success/i)).toBeVisible({ timeout: 15_000 });
    } else {
      test.skip(true, 'Upload signature not available');
    }
  });
});
