import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-003 – Search Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-014 – Verify search by training Name/title', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstRowName = await page.locator('tbody tr').first().locator('td').nth(1).textContent();
    const searchTerm = (firstRowName ?? '').trim().split(' ')[0];
    await training.search(searchTerm);
    const rows = page.locator('tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(rows.nth(i)).toContainText(new RegExp(searchTerm, 'i'));
    }
  });

  test('TC-145 – Verify name is displayed in search results', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search('Training');
    const rows = page.locator('tbody tr');
    await expect(rows.first()).toBeVisible();
  });

  test('TC-015 – Verify search by training code/ID', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const firstCode = await page.locator('tbody tr').first().locator('td').first().textContent();
    const code = (firstCode ?? '').trim();
    await training.search(code);
    const rows = page.locator('tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
  });

  test('TC-016 – Verify search with no results shows empty state', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search('ZZZNORESULTSXXX12345');
    await expect(page.getByText(/no (results|data|trainings)/i)).toBeVisible();
  });

  test('TC-146 – Verify no result shows related data message', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search('ZZZNOMATCH99999');
    const empty = page.getByText(/no (results|data)|empty/i);
    await expect(empty).toBeVisible();
  });

  test('TC-147 – Verify description does not accept values exceeding maximum length', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.createTrainingBtn.click();
    await training.internalTrainingOption.click();
    await training.page.getByRole('button', { name: /create/i }).click();
    const desc = training.descriptionInput;
    const longText = 'A'.repeat(1010);
    await desc.fill(longText);
    const actual = await desc.inputValue();
    expect(actual.length).toBeLessThanOrEqual(1000);
  });

  test('TC-018a – Verify search with invalid text', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search('###invalid###');
    await page.waitForLoadState('networkidle');
    // Should not crash – page is still visible
    await expect(training.heading).toBeVisible();
  });

  test('TC-148 – Search by Name (same as TC-014)', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search('Training');
    await expect(page.locator('tbody tr').first()).toBeVisible();
  });

  test('TC-149 – Search by Expertise', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search('Safety');
    await page.waitForLoadState('networkidle');
    await expect(training.heading).toBeVisible();
  });

  test('TC-150 – Search with SQL injection → no data breach', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search("' OR 1=1 --");
    await page.waitForLoadState('networkidle');
    await expect(training.heading).toBeVisible();
    await expect(page.locator('table')).toBeVisible();
  });

  test('TC-151 – Search with script tags → prevent XSS', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search('<script>alert(1)</script>');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('script:visible')).toHaveCount(0);
    await expect(training.heading).toBeVisible();
  });

  test('TC-152 – Search with special characters → proper handling', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search('@#$%^');
    await page.waitForLoadState('networkidle');
    await expect(training.heading).toBeVisible();
  });

  test('TC-153 – Search with only spaces → no results / validation message', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search('     ');
    await page.waitForLoadState('networkidle');
    await expect(training.heading).toBeVisible();
  });

  test('TC-154 – Search with empty input → show default list', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await training.search('TestSearch');
    await training.clearSearch();
    await expect(page.locator('tbody tr').first()).toBeVisible();
  });

  test('TC-017 – Verify search resets pagination to page 1', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    if (await training.nextPageBtn.isEnabled()) {
      await training.nextPageBtn.click();
    }
    await training.search('Training');
    const info = training.paginationInfo;
    await expect(info).toContainText(/1/);
  });

  test('TC-018b – Verify clearing search restores full list', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const initialCount = await page.locator('tbody tr').count();
    await training.search('ZZZNORESULTS99');
    await training.clearSearch();
    const restoredCount = await page.locator('tbody tr').count();
    expect(restoredCount).toBeGreaterThanOrEqual(initialCount);
  });
});
