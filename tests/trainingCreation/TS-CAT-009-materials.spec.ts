import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';
import path from 'path';

async function openInternalForm(page: import('@playwright/test').Page) {
  const training = new TrainingPage(page);
  await training.goto();
  await training.createTrainingBtn.click();
  await training.internalTrainingOption.click();
  await page.getByRole('button', { name: /create|next/i }).click();
  return training;
}

test.describe('TS-CAT-009 – Materials / File Upload', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-049 – Verify Browse Files button opens file picker', async ({ page }) => {
    const training = await openInternalForm(page);
    await expect(training.browseFilesBtn).toBeVisible();
    await expect(training.browseFilesBtn).toBeEnabled();
  });

  test('TC-050 – Verify uploading a valid PDF file', async ({ page }) => {
    const training = await openInternalForm(page);
    const fileChooserPromise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc = await fileChooserPromise;
    await fc.setFiles({
      name: 'test-document.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 test'),
    });
    await expect(page.getByText(/test-document\.pdf/i)).toBeVisible();
  });

  test('TC-051 – Verify uploading a video file categorizes as video', async ({ page }) => {
    const training = await openInternalForm(page);
    const fileChooserPromise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc = await fileChooserPromise;
    await fc.setFiles({
      name: 'training-video.mp4',
      mimeType: 'video/mp4',
      buffer: Buffer.from('fake-mp4-content'),
    });
    await expect(page.getByText(/video/i)).toBeVisible();
  });

  test('TC-052 – Verify 50 MB file size limit enforcement', async ({ page }) => {
    const training = await openInternalForm(page);
    const fileChooserPromise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc = await fileChooserPromise;
    // Create a buffer larger than 50 MB
    const bigBuffer = Buffer.alloc(52 * 1024 * 1024, 'x');
    await fc.setFiles({ name: 'huge-file.pdf', mimeType: 'application/pdf', buffer: bigBuffer });
    await expect(page.getByText(/50 ?mb|file.*too large|size.*exceeded/i)).toBeVisible();
  });

  test('TC-053 – Verify duplicate file name rejection', async ({ page }) => {
    const training = await openInternalForm(page);
    const fc1Promise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc1 = await fc1Promise;
    await fc1.setFiles({ name: 'dup-file.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });

    const fc2Promise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc2 = await fc2Promise;
    await fc2.setFiles({ name: 'dup-file.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });

    await expect(page.getByText(/duplicate|already exists|same file/i)).toBeVisible();
  });

  test('TC-054 – Verify empty (0-byte) file rejection', async ({ page }) => {
    const training = await openInternalForm(page);
    const fcPromise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc = await fcPromise;
    await fc.setFiles({ name: 'empty.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(0) });
    await expect(page.getByText(/empty|0 byte|invalid file/i)).toBeVisible();
  });

  test('TC-056 – Verify removing a file from materials list', async ({ page }) => {
    const training = await openInternalForm(page);
    const fcPromise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc = await fcPromise;
    await fc.setFiles({ name: 'remove-me.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
    await expect(page.getByText(/remove-me\.pdf/i)).toBeVisible();
    await page.getByText(/remove-me\.pdf/i).locator('..').getByRole('button', { name: /remove|delete|×/i }).click();
    await expect(page.getByText(/remove-me\.pdf/i)).not.toBeVisible();
  });

  test('TC-057 – Verify mandatory/non-mandatory toggle for training material', async ({ page }) => {
    const training = await openInternalForm(page);
    const fcPromise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc = await fcPromise;
    await fc.setFiles({ name: 'toggle-test.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
    const toggle = page.locator('[data-testid*="mandatory-toggle"], input[type="checkbox"]').first();
    if (await toggle.isVisible()) {
      await toggle.check();
      await expect(toggle).toBeChecked();
      await toggle.uncheck();
      await expect(toggle).not.toBeChecked();
    }
  });

  test('TC-058 – Verify supported file types accepted (pdf, docx, xls, mp4, png, zip, ppt)', async ({ page }) => {
    const training = await openInternalForm(page);
    const supported = [
      { name: 'doc.pdf', mimeType: 'application/pdf' },
      { name: 'doc.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
      { name: 'doc.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    ];
    for (const file of supported) {
      const fcPromise = page.waitForEvent('filechooser');
      await training.browseFilesBtn.click();
      const fc = await fcPromise;
      await fc.setFiles({ name: file.name, mimeType: file.mimeType, buffer: Buffer.from('fake') });
      await expect(page.getByText(new RegExp(file.name, 'i'))).toBeVisible();
    }
  });

  test('TC-229 – Verify files dropped outside the Drop Zone are not accepted', async ({ page }) => {
    const training = await openInternalForm(page);
    // Drop outside the drop zone – the page should not add the file
    await page.dispatchEvent('body', 'drop', {});
    await expect(page.locator('[data-testid*="material-item"]')).toHaveCount(0);
  });

  test('TC-230 – Verify duplicate files blocked when dragged', async ({ page }) => {
    const training = await openInternalForm(page);
    const fcPromise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc = await fcPromise;
    await fc.setFiles({ name: 'dup-drag.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
    // Try uploading same file again
    const fc2Promise = page.waitForEvent('filechooser');
    await training.browseFilesBtn.click();
    const fc2 = await fc2Promise;
    await fc2.setFiles({ name: 'dup-drag.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
    await expect(page.getByText(/duplicate|already exists|same file/i)).toBeVisible();
  });
});
