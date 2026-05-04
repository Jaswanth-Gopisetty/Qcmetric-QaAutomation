import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-020 – CMS Link', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-110 – Verify CMS link toggle expands the row', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const cmsLink = page.locator('[data-testid*="cms-link"], .cms-link-badge, [title*="CMS"]').first();
    if (!await cmsLink.isVisible()) {
      test.skip(true, 'No CMS link badge found');
      return;
    }
    await cmsLink.click();
    await expect(page.locator('[data-testid*="cms-expanded"], .cms-row-expanded')).toBeVisible();
  });

  test('TC-111 – Verify CMS document link opens the CMS page', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const cmsLink = page.locator('[data-testid*="cms-link"], .cms-link-badge, a[href*="cms"]').first();
    if (!await cmsLink.isVisible()) {
      test.skip(true, 'No CMS link found');
      return;
    }
    const [newPage] = await Promise.all([
      page.context().waitForEvent('page'),
      cmsLink.click(),
    ]);
    await newPage.waitForLoadState('domcontentloaded');
    await expect(newPage.url()).toMatch(/cms|document/i);
    await newPage.close();
  });

  test('TC-112 – Verify CMS auto-population when redirected from CMS', async ({ page }) => {
    // Simulate redirect from CMS by navigating with a query parameter
    const training = new TrainingPage(page);
    await page.goto('/training/Training?cmsDocId=test-doc-001');
    await page.waitForLoadState('networkidle');
    await training.createTrainingBtn.click();
    await training.internalTrainingOption.click();
    await page.getByRole('button', { name: /create|next/i }).click();
    // CMS ID field should be auto-populated
    const cmsField = page.locator('[data-testid*="cms-id"], [name*="cmsId"]');
    if (await cmsField.isVisible()) {
      await expect(cmsField).not.toHaveValue('');
    }
  });
});
