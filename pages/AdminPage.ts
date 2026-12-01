import { Locator, Page } from '@playwright/test';

export class AdminPage {
  readonly systemUsersHeading: Locator;
  readonly usernameFilter: Locator;
  readonly searchButton: Locator;
  readonly resultRows: Locator;

  constructor(private readonly page: Page) {
    this.systemUsersHeading = page.getByRole('heading', { name: 'System Users' });
    this.usernameFilter = page.locator('.oxd-input-group:has(label:text-is("Username")) input');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resultRows = page.locator('.oxd-table-body .oxd-table-card');
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/admin/viewSystemUsers', { waitUntil: 'domcontentloaded' });
    await this.usernameFilter.waitFor();
  }

  async searchByUsername(username: string): Promise<void> {
    await this.usernameFilter.fill(username);
    await this.searchButton.click();
  }
}
