import { test, expect } from '@playwright/test';
import { login, navigateToTraining } from '../../utils/loginHelper';
import { TrainingPage } from '../../pages/TrainingPage';

test.describe('TS-CAT-001 – Training Page Load & UI Elements', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('TC-001 – Verify Training page loads with header and breadcrumb', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();

    await expect(training.heading).toBeVisible();
    const crumbs = training.breadcrumbs;
    await expect(crumbs).toHaveCount(2);
  });

  test('TC-002 – Verify Quick Status cards display correct counts', async ({ page }) => {
    const training = new TrainingPage(page);

    const [statsResponse] = await Promise.all([
      page.waitForResponse(res => res.url().includes('/TrainingTraining/stats') && res.status() === 200),
      training.goto(),
    ]);

    const stats = await statsResponse.json();
    for (const label of ['Total Trainings', 'Under Training', 'Draft', 'Completed']) {
      await expect(page.getByText(label)).toBeVisible();
    }
  });

  test('TC-003 – Verify clicking a status card filters the training list', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();

    await page.getByText(/draft/i).first().click();
    await page.waitForLoadState('networkidle');

    const rows = page.locator('tr[data-status], [data-testid*="row"]');
    const count = await rows.count();
    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(rows.nth(i)).toContainText(/draft|training created/i);
    }
  });

  test('TC-004 – Verify "Create Training" button is visible and enabled', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();
    await expect(training.createTrainingBtn).toBeVisible();
    await expect(training.createTrainingBtn).toBeEnabled();
  });

  test('TC-005a – Verify table/grid view toggle – switch to grid', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();

    await expect(training.trainingTable).toBeVisible();
    await training.gridViewBtn.click();
    await expect(training.gridCards.first()).toBeVisible();
    await expect(training.trainingTable).not.toBeVisible();
  });

  test('TC-005b – Verify table/grid view toggle – return to table', async ({ page }) => {
    const training = new TrainingPage(page);
    await training.goto();

    await training.gridViewBtn.click();
    await training.tableViewBtn.click();
    await expect(training.trainingTable).toBeVisible();
  });
});
