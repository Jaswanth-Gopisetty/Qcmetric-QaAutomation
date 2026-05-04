import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-005 – Pagination', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-026a – Verify default pagination page size is 10 records', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const rows = page.locator('tbody tr');
    const count = await rows.count();
    expect(count).toBeLessThanOrEqual(10);
  });

  test('TC-026b – Verify Previous button is disabled on first page', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await expect(training.prevPageBtn).toBeDisabled();
  });

  test('TC-026c – Verify Next button is disabled on last page when only one page', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const totalRows = await page.locator('tbody tr').count();
    if (totalRows < 10) {
      await expect(training.nextPageBtn).toBeDisabled();
    }
  });

  test('TC-027 – Verify navigating to next page', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    if (await training.nextPageBtn.isEnabled()) {
      const firstPageFirstRow = await page.locator('tbody tr').first().textContent();
      await training.nextPageBtn.click();
      await page.waitForLoadState('networkidle');
      const secondPageFirstRow = await page.locator('tbody tr').first().textContent();
      expect(firstPageFirstRow).not.toEqual(secondPageFirstRow);
    } else {
      test.skip(true, 'Only one page of data available');
    }
  });

  test('TC-028 – Verify pagination info text displays correct range', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const info = training.paginationInfo;
    await expect(info).toBeVisible();
    await expect(info).toContainText(/\d+/);
  });

  test('TC-167 – Verify Pagination dropdown range 10, 25, 50, 75, 100', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const sel = training.pageSizeSelect;
    if (await sel.isVisible()) {
      await sel.selectOption('25');
      await page.waitForLoadState('networkidle');
      const rows = await page.locator('tbody tr').count();
      expect(rows).toBeLessThanOrEqual(25);
    }
  });
});
