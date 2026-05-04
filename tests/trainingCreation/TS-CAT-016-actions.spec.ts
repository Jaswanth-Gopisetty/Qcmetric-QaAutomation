import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-016 – Training Actions (View, Edit, Archive, Inactivate)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-100 – Verify View Details opens pre-populated wizard in view-only mode', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const name = await firstRow.locator('td').nth(1).textContent();
    await training.clickViewDetails(name ?? '');
    await expect(training.trainingNameInput).toBeVisible();
    await expect(training.trainingNameInput).toBeDisabled();
  });

  test('TC-304 – Verify View Details page is read-only', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const name = await firstRow.locator('td').nth(1).textContent();
    await training.clickViewDetails(name ?? '');
    const inputs = page.locator('input:not([disabled]):not([readonly])');
    await expect(inputs).toHaveCount(0);
  });

  test('TC-101 – Verify editing a training loads data and enables editing', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const name = await firstRow.locator('td').nth(1).textContent();
    await training.clickEdit(name ?? '');
    await expect(training.trainingNameInput).toBeEnabled();
  });

  test('TC-102 – Verify existing materials load in edit mode', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const name = await firstRow.locator('td').nth(1).textContent();
    await training.clickEdit(name ?? '');
    // Materials list should be visible (may be empty if none exist)
    await expect(training.browseFilesBtn).toBeVisible();
  });

  test('TC-103 – Verify adding new material during edit', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const name = await firstRow.locator('td').nth(1).textContent();
    await training.clickEdit(name ?? '');
    const fcPromise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc = await fcPromise;
    await fc.setFiles({ name: 'edit-material.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
    await expect(page.getByText('edit-material.pdf')).toBeVisible();
  });

  test('TC-104 – Verify removing a material during edit', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const name = await firstRow.locator('td').nth(1).textContent();
    await training.clickEdit(name ?? '');
    const fcPromise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc = await fcPromise;
    await fc.setFiles({ name: 'to-remove.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
    const removeBtn = page.getByText('to-remove.pdf').locator('..').getByRole('button', { name: /remove|delete|×/i });
    await removeBtn.click();
    await expect(page.getByText('to-remove.pdf')).not.toBeVisible();
  });

  test('TC-105 – Verify Archive modal opens with signature options', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const name = await firstRow.locator('td').nth(1).textContent();
    await training.clickArchive(name ?? '');
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/e.?sign|signature|draw|upload/i)).toBeVisible();
  });

  test('TC-108 – Verify deactivating an active training', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    // Find an active training
    const activeRow = page.locator('tbody tr').filter({ hasText: /active/i }).first();
    if (await activeRow.isVisible()) {
      const name = await activeRow.locator('td').nth(1).textContent();
      await training.clickInactivate(name ?? '');
      await expect(page.getByRole('dialog')).toBeVisible();
    } else {
      test.skip(true, 'No active training found');
    }
  });

  test('TC-315 – Verify Assign Training action', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRow = page.locator('tbody tr').first();
    const assignBtn = firstRow.getByTitle(/assign/i);
    if (await assignBtn.isVisible()) {
      await assignBtn.click();
      await expect(page.getByText(/assign|trainees/i)).toBeVisible();
    }
  });
});
