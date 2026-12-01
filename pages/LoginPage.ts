import { Locator, Page } from '@playwright/test';

export class HrmLoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly submitButton: Locator;
  readonly errorAlert: Locator;
  readonly fieldErrors: Locator;
  readonly forgotLink: Locator;

  constructor(private readonly page: Page) {
    this.username = page.locator('input[name="username"]');
    this.password = page.locator('input[name="password"]');
    this.submitButton = page.locator('button[type="submit"]');
    this.errorAlert = page.locator('.oxd-alert-content-text');
    this.fieldErrors = page.locator('.oxd-input-field-error-message');
    this.forgotLink = page.getByText('Forgot your password?');
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/auth/login', { waitUntil: 'domcontentloaded' });
    await this.username.waitFor();
  }

  async login(username: string, password: string): Promise<void> {
    if (username) await this.username.fill(username);
    if (password) await this.password.fill(password);
    await this.submitButton.click();
  }

  async fieldErrorTexts(): Promise<string> {
    return (await this.fieldErrors.allTextContents()).map((t) => t.trim()).join(' | ');
  }
}
