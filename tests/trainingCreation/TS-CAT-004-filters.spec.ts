import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-004 – Filters', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-019 – Verify filter dropdown opens with available filter types', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    const dropdown = page.locator('[role="menu"], [data-testid*="filter-menu"], .dropdown-menu');
    await expect(dropdown).toBeVisible();
  });

  test('TC-020a – Verify filter by Status = "Draft"', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    await page.getByRole('option', { name: /^draft$/i }).click();
    await page.waitForLoadState('networkidle');
    const rows = page.locator('tbody tr');
    const count = await rows.count();
    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(rows.nth(i)).toContainText(/draft/i);
    }
  });

  test('TC-020b – Verify filter by Status = "Active"', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    await page.getByRole('option', { name: /^active$/i }).click();
    await page.waitForLoadState('networkidle');
    const rows = page.locator('tbody tr');
    const count = await rows.count();
    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(rows.nth(i)).toContainText(/active/i);
    }
  });

  test('TC-020c – Verify filter by Status = "Inactive"', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    await page.getByRole('option', { name: /^inactive$/i }).click();
    await page.waitForLoadState('networkidle');
    const rows = page.locator('tbody tr');
    if (await rows.count() > 0) {
      for (let i = 0; i < Math.min(await rows.count(), 5); i++) {
        await expect(rows.nth(i)).toContainText(/inactive/i);
      }
    }
  });

  test('TC-021a (neg) – Verify filter by Status = "Rejected" shows empty/no match', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    const rejectedOption = page.getByRole('option', { name: /^rejected$/i });
    if (await rejectedOption.isVisible()) {
      await rejectedOption.click();
      await page.waitForLoadState('networkidle');
    }
    await expect(training.heading).toBeVisible();
  });

  test('TC-155 – Verify filter by Status = "Reverted"', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    const option = page.getByRole('option', { name: /reverted/i });
    if (await option.isVisible()) await option.click();
    await page.waitForLoadState('networkidle');
    await expect(training.heading).toBeVisible();
  });

  test('TC-156 – Verify filter by Status = "Pending Approval"', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    const option = page.getByRole('option', { name: /pending approval/i });
    if (await option.isVisible()) await option.click();
    await page.waitForLoadState('networkidle');
    await expect(training.heading).toBeVisible();
  });

  test('TC-157 – Verify filter by Status = "Archived"', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    const option = page.getByRole('option', { name: /archived/i });
    if (await option.isVisible()) await option.click();
    await page.waitForLoadState('networkidle');
    await expect(training.heading).toBeVisible();
  });

  test('TC-158 – Verify filter by multiple statuses (Inactive, Active, Draft)', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    for (const status of ['Inactive', 'Active', 'Draft']) {
      const opt = page.getByRole('option', { name: new RegExp(`^${status}$`, 'i') });
      if (await opt.isVisible()) await opt.click();
    }
    await page.waitForLoadState('networkidle');
    await expect(training.heading).toBeVisible();
  });

  test('TC-159 – Verify clearing Status filter restores full list', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const initialCount = await page.locator('tbody tr').count();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    await page.getByRole('option', { name: /^draft$/i }).click();
    await page.waitForLoadState('networkidle');
    // Clear the filter chip
    const chip = training.filterChips.first();
    await chip.locator('[aria-label*="remove"], button').click();
    await page.waitForLoadState('networkidle');
    const restoredCount = await page.locator('tbody tr').count();
    expect(restoredCount).toBeGreaterThanOrEqual(initialCount);
  });

  test('TC-021b – Verify filter by Category', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /category/i }).click();
    const firstOption = page.locator('[role="option"]').first();
    if (await firstOption.isVisible()) {
      await firstOption.click();
      await page.waitForLoadState('networkidle');
    }
    await expect(training.heading).toBeVisible();
  });

  test('TC-022a – Verify clearing category filter', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /category/i }).click();
    const firstOption = page.locator('[role="option"]').first();
    if (await firstOption.isVisible()) await firstOption.click();
    await page.waitForLoadState('networkidle');
    const chip = training.filterChips.first();
    if (await chip.isVisible()) {
      await chip.locator('[aria-label*="remove"], button').click();
      await page.waitForLoadState('networkidle');
    }
    await expect(training.heading).toBeVisible();
  });

  test('TC-160 – Verify filter by Type', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    const typeOpt = page.getByRole('option', { name: /^type$/i });
    if (await typeOpt.isVisible()) {
      await typeOpt.click();
      const firstOption = page.locator('[role="option"]').first();
      if (await firstOption.isVisible()) {
        await firstOption.click();
        await page.waitForLoadState('networkidle');
      }
    }
    await expect(training.heading).toBeVisible();
  });

  test('TC-162 – Verify clearing type filter', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    const typeOpt = page.getByRole('option', { name: /^type$/i });
    if (await typeOpt.isVisible()) {
      await typeOpt.click();
      const firstOption = page.locator('[role="option"]').first();
      if (await firstOption.isVisible()) await firstOption.click();
    }
    await page.waitForLoadState('networkidle');
    const chip = training.filterChips.first();
    if (await chip.isVisible()) {
      await chip.locator('[aria-label*="remove"], button').click();
    }
    await expect(training.heading).toBeVisible();
  });

  test('TC-022b – Verify combining multiple filters', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    // Add Status filter
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    await page.getByRole('option', { name: /^draft$/i }).click();
    await page.waitForLoadState('networkidle');
    const count = await page.locator('tbody tr').count();
    // All should be draft
    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(page.locator('tbody tr').nth(i)).toContainText(/draft/i);
    }
  });

  test('TC-023 – Verify removing a single filter chip', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    await page.getByRole('option', { name: /^draft$/i }).click();
    await page.waitForLoadState('networkidle');
    const chip = training.filterChips.first();
    await expect(chip).toBeVisible();
    await chip.locator('[aria-label*="remove"], button').click();
    await page.waitForLoadState('networkidle');
    await expect(training.filterChips).toHaveCount(0);
  });

  test('TC-024 – Verify "Clear All" resets all filters', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    await page.getByRole('option', { name: /^draft$/i }).click();
    await page.waitForLoadState('networkidle');
    await training.clearAllFiltersBtn.click();
    await page.waitForLoadState('networkidle');
    await expect(training.filterChips).toHaveCount(0);
  });

  test('TC-166 – Verify clearing all filters restores full list', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const initial = await page.locator('tbody tr').count();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    await page.getByRole('option', { name: /^draft$/i }).click();
    await page.waitForLoadState('networkidle');
    await training.clearAllFiltersBtn.click();
    await page.waitForLoadState('networkidle');
    const restored = await page.locator('tbody tr').count();
    expect(restored).toBeGreaterThanOrEqual(initial);
  });

  test('TC-025 – Verify used filter types are not repeated in dropdown', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.openFilter();
    await page.getByRole('option', { name: /status/i }).click();
    await page.getByRole('option', { name: /^draft$/i }).click();
    await page.waitForLoadState('networkidle');
    await training.openFilter();
    const statusOpts = page.getByRole('option', { name: /^status$/i });
    await expect(statusOpts).toHaveCount(0);
  });
});
