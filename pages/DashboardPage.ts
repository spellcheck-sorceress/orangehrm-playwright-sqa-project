import { Locator, Page } from '@playwright/test';

export class DashboardPage {
  readonly breadcrumbTitle: Locator;
  readonly widgets: Locator;
  readonly userDropdown: Locator;
  readonly logoutItem: Locator;

  constructor(private readonly page: Page) {
    this.breadcrumbTitle = page.locator('.oxd-topbar-header-breadcrumb h6');
    this.widgets = page.locator('.orangehrm-dashboard-widget');
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.logoutItem = page.getByRole('menuitem', { name: 'Logout' });
  }

  menuLink(name: string): Locator {
    return this.page.getByRole('link', { name, exact: true });
  }

  async openMenu(name: string): Promise<void> {
    await this.menuLink(name).click();
  }

  async logout(): Promise<void> {
    await this.userDropdown.click();
    await this.logoutItem.click();
  }
}
