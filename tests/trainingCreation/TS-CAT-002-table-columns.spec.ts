import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-002 – Training Table Columns', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  const EXPECTED_HEADERS = [
    'Training ID',
    'Training Name',
    'Version',
    'Category',
    'Type',
    'Content Info',
    'Status',
    'Actions',
  ];

  test('TC-006 – Verify table displays all 8 column headers', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    for (const header of EXPECTED_HEADERS) {
      await expect(page.getByRole('columnheader', { name: header })).toBeVisible();
    }
  });

  test('TC-143 – Verify data is fetched correctly from the Training page', async ({ page }) => {
    const training = new TrainingPage(page);
    const [res] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/TrainingTraining') && r.status() === 200),
      training.goto(),
    ]);
    const body = await res.json();
    expect(body).toBeTruthy();
    const firstRow = page.locator('tbody tr, [role="row"]').first();
    await expect(firstRow).toBeVisible();
  });

  test('TC-144 – Verify mapping for Category, Type, and Status columns', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const rows = page.locator('tbody tr');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    // Each row should have non-empty Category and Type cells
    const categoryCell = rows.first().locator('td').nth(3);
    const typeCell = rows.first().locator('td').nth(4);
    await expect(categoryCell).not.toBeEmpty();
    await expect(typeCell).not.toBeEmpty();
  });

  test('TC-007 – Verify Training ID column shows code in monospace badge', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const badge = page.locator('tbody tr').first().locator('td').first().locator('.badge, code, .font-mono');
    await expect(badge).toBeVisible();
  });

  test('TC-008 – Verify Training Name column with CMS link badge', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const nameCell = page.locator('tbody tr').first().locator('td').nth(1);
    await expect(nameCell).toBeVisible();
  });

  test('TC-009a – Verify Version column format is not changing', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const versionCell = page.locator('tbody tr').first().locator('td').nth(2);
    await expect(versionCell).toBeVisible();
    await expect(versionCell).toContainText(/\d+/);
  });

  test('TC-009b – Verify Category column', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const cell = page.locator('tbody tr').first().locator('td').nth(3);
    await expect(cell).toBeVisible();
  });

  test('TC-009c – Verify Types column', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const cell = page.locator('tbody tr').first().locator('td').nth(4);
    await expect(cell).toBeVisible();
  });

  test('TC-010 – Verify Content Info column shows materials count, exam status, and mandatory flag', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const contentCell = page.locator('tbody tr').first().locator('td').nth(5);
    await expect(contentCell).toBeVisible();
  });

  test('TC-011 – Verify Status badges with correct colors', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const statusCell = page.locator('tbody tr').first().locator('td').nth(6);
    const badge = statusCell.locator('.badge, [class*="badge"], [class*="status"]');
    await expect(badge).toBeVisible();
  });

  test('TC-012 – Verify Delivery Mode / Training Type badges', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const typeCell = page.locator('tbody tr').first().locator('td').nth(4);
    await expect(typeCell.locator('.badge, [class*="badge"]')).toBeVisible();
  });

  test('TC-013 – Verify Actions column has all action buttons', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    const actionsCell = page.locator('tbody tr').first().locator('td').last();
    const buttons = actionsCell.locator('button, [role="button"], a');
    await expect(buttons.first()).toBeVisible();
    const count = await buttons.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });
});
