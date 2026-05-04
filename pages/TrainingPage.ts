import { Page, expect, Locator } from '@playwright/test';
import { BASE_URL } from '../utils/loginHelper';

export class TrainingPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Navigation ────────────────────────────────────────────────────────────
  async goto() {
    await this.page.goto(`${BASE_URL}/training/Training`);
    await this.page.waitForLoadState('networkidle');
  }

  // ── Header / Breadcrumb ───────────────────────────────────────────────────
  get heading(): Locator {
    return this.page.getByRole('heading', { name: /training/i }).first();
  }

  get breadcrumbs(): Locator {
    return this.page.locator('[aria-label="breadcrumb"] li, nav[aria-label="breadcrumb"] a, .breadcrumb li');
  }

  // ── Stat cards ────────────────────────────────────────────────────────────
  getStatCard(label: string): Locator {
    return this.page.locator('.stat-card, [data-testid*="stat"]').filter({ hasText: label });
  }

  // ── Table / Grid toggle ───────────────────────────────────────────────────
  get tableViewBtn(): Locator {
    return this.page.locator('[aria-label="table view"], button[title*="table"], button:has([data-testid="list-icon"])').first();
  }

  get gridViewBtn(): Locator {
    return this.page.locator('[aria-label="grid view"], button[title*="grid"], button:has([data-testid="grid-icon"])').first();
  }

  get trainingTable(): Locator {
    return this.page.locator('table, [role="table"]').first();
  }

  get gridCards(): Locator {
    return this.page.locator('.grid-card, [data-testid*="grid-card"], .training-card');
  }

  // ── Create button ─────────────────────────────────────────────────────────
  get createTrainingBtn(): Locator {
    return this.page.getByRole('button', { name: /create training/i });
  }

  // ── Search ────────────────────────────────────────────────────────────────
  get searchInput(): Locator {
    return this.page.getByPlaceholder(/search/i).first();
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.page.waitForLoadState('networkidle');
  }

  async clearSearch() {
    await this.searchInput.clear();
    await this.page.waitForLoadState('networkidle');
  }

  // ── Filters ───────────────────────────────────────────────────────────────
  get filterDropdown(): Locator {
    return this.page.getByRole('button', { name: /filter/i });
  }

  async openFilter() {
    await this.filterDropdown.click();
  }

  get filterChips(): Locator {
    return this.page.locator('.filter-chip, [data-testid*="filter-chip"]');
  }

  get clearAllFiltersBtn(): Locator {
    return this.page.getByRole('button', { name: /clear all/i });
  }

  // ── Pagination ────────────────────────────────────────────────────────────
  get nextPageBtn(): Locator {
    return this.page.getByRole('button', { name: /next/i });
  }

  get prevPageBtn(): Locator {
    return this.page.getByRole('button', { name: /previous|prev/i });
  }

  get paginationInfo(): Locator {
    return this.page.locator('[data-testid*="pagination-info"], .pagination-info, text=/showing/i');
  }

  get pageSizeSelect(): Locator {
    return this.page.locator('select[name*="pageSize"], [data-testid*="page-size"]');
  }

  // ── Create Training Wizard ────────────────────────────────────────────────
  get internalTrainingOption(): Locator {
    return this.page.getByText(/internal training/i).first();
  }

  get clientSpecificOption(): Locator {
    return this.page.getByText(/client.specific/i).first();
  }

  get selectClientDropdown(): Locator {
    return this.page.getByLabel(/select client/i);
  }

  // ── Form fields – Section 1 ───────────────────────────────────────────────
  get trainingNameInput(): Locator {
    return this.page.getByLabel(/training name/i);
  }

  get trainingCodeInput(): Locator {
    return this.page.getByLabel(/training (id|code)/i);
  }

  get descriptionInput(): Locator {
    return this.page.getByLabel(/description/i);
  }

  get categoryDropdown(): Locator {
    return this.page.getByLabel(/category/i).first();
  }

  get subCategoryDropdown(): Locator {
    return this.page.getByLabel(/sub.?category/i);
  }

  get deliveryModeDropdown(): Locator {
    return this.page.getByLabel(/delivery mode|training type/i);
  }

  get locationDropdown(): Locator {
    return this.page.getByLabel(/location/i);
  }

  get durationInput(): Locator {
    return this.page.getByLabel(/duration/i);
  }

  get durationUnitDropdown(): Locator {
    return this.page.locator('[name*="durationUnit"], [data-testid*="duration-unit"]');
  }

  get minTimeInput(): Locator {
    return this.page.getByLabel(/minimum time to spend/i);
  }

  // ── Materials ─────────────────────────────────────────────────────────────
  get browseFilesBtn(): Locator {
    return this.page.getByRole('button', { name: /browse files|upload/i });
  }

  get fileInput(): Locator {
    return this.page.locator('input[type="file"]');
  }

  get materialsList(): Locator {
    return this.page.locator('[data-testid*="material-item"], .material-row');
  }

  // ── Exam section ──────────────────────────────────────────────────────────
  get examRequiredCheckbox(): Locator {
    return this.page.getByLabel(/exam required/i);
  }

  get examSearchInput(): Locator {
    return this.page.getByPlaceholder(/search exam/i);
  }

  // ── Due dates ─────────────────────────────────────────────────────────────
  get dueDaysInput(): Locator {
    return this.page.getByLabel(/due days/i);
  }

  get retrainingDueInput(): Locator {
    return this.page.getByLabel(/retraining due/i);
  }

  get certificationValidInput(): Locator {
    return this.page.getByLabel(/certification valid until|certificate due/i);
  }

  // ── Advanced Settings ─────────────────────────────────────────────────────
  get advancedSettingsToggle(): Locator {
    return this.page.getByText(/advanced settings/i);
  }

  get mandatoryCheckbox(): Locator {
    return this.page.getByLabel(/mandatory/i).first();
  }

  get verificationCheckbox(): Locator {
    return this.page.getByLabel(/training task must be verified/i);
  }

  get verifierSearchInput(): Locator {
    return this.page.getByPlaceholder(/search verifier/i);
  }

  get voluntaryEnrollmentCheckbox(): Locator {
    return this.page.getByLabel(/allow trainees to voluntarily/i);
  }

  get fileUploadRequiredCheckbox(): Locator {
    return this.page.getByLabel(/file upload required/i);
  }

  get supervisorApprovalCheckbox(): Locator {
    return this.page.getByLabel(/supervisor approval/i);
  }

  // ── Form actions ──────────────────────────────────────────────────────────
  get saveBtn(): Locator {
    return this.page.getByRole('button', { name: /save|create/i }).last();
  }

  get cancelBtn(): Locator {
    return this.page.getByRole('button', { name: /cancel/i });
  }

  // ── Row actions ───────────────────────────────────────────────────────────
  async getRowActions(trainingName: string): Promise<Locator> {
    const row = this.page.locator('tr, [role="row"]').filter({ hasText: trainingName });
    return row.locator('[data-testid*="action"], button');
  }

  async clickViewDetails(trainingName: string) {
    const row = this.page.locator('tr, [role="row"]').filter({ hasText: trainingName });
    await row.getByTitle(/view details/i).click();
  }

  async clickEdit(trainingName: string) {
    const row = this.page.locator('tr, [role="row"]').filter({ hasText: trainingName });
    await row.getByTitle(/edit/i).click();
  }

  async clickArchive(trainingName: string) {
    const row = this.page.locator('tr, [role="row"]').filter({ hasText: trainingName });
    await row.getByTitle(/archive/i).click();
  }

  async clickInactivate(trainingName: string) {
    const row = this.page.locator('tr, [role="row"]').filter({ hasText: trainingName });
    await row.getByTitle(/inactivat/i).click();
  }

  // ── Toast / alerts ────────────────────────────────────────────────────────
  get successToast(): Locator {
    return this.page.locator('[role="status"], .toast-success, [data-testid*="toast"]').filter({ hasText: /success/i });
  }

  get errorToast(): Locator {
    return this.page.locator('[role="alert"], .toast-error, [data-testid*="toast"]').filter({ hasText: /error|fail/i });
  }

  // ── Status badge helpers ──────────────────────────────────────────────────
  getStatusBadge(status: string): Locator {
    return this.page.locator('.badge, [data-testid*="status"]').filter({ hasText: status });
  }
}
