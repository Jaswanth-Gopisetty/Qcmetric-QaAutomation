import { Page } from '@playwright/test';

export const TEST_CREDENTIALS = {
  username: 'testuser',
  password: 'Password@123',
  tenant: 'ATPL',
  tenantCode: 'OP-TESTDEVCOM-001',
  location: 'Hyderabad',
};

export const BASE_URL = 'https://dev-ui.qcmetric.com';

/**
 * Performs full login including tenant selection.
 */
export async function login(page: Page): Promise<void> {
  await page.goto(`${BASE_URL}/login`);
  await page.getByLabel(/username/i).fill(TEST_CREDENTIALS.username);
  await page.getByLabel(/password/i).fill(TEST_CREDENTIALS.password);
  await page.getByRole('button', { name: /sign in/i }).click();

  // Tenant selection page
  await page.waitForURL(`${BASE_URL}/tenants-selection`, { timeout: 15_000 });
  await page.getByText(TEST_CREDENTIALS.tenant).click();
  await page.getByText(TEST_CREDENTIALS.location).click();
  await page.getByRole('button', { name: /proceed|continue|go/i }).click();

  // Wait for dashboard
  await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15_000 });
}

/**
 * Navigates to the Training Creation page from the dashboard.
 */
export async function navigateToTraining(page: Page): Promise<void> {
  await page.goto(`${BASE_URL}/training/Training`);
  await page.waitForLoadState('networkidle');
}
