import { Locator, Page } from '@playwright/test';

export class HrmForgotPasswordPage {
  readonly username: Locator;
  readonly resetButton: Locator;
  readonly fieldErrors: Locator;

  constructor(private readonly page: Page) {
    this.username = page.locator('input[name="username"]');
    this.resetButton = page.getByRole('button', { name: 'Reset Password' });
    this.fieldErrors = page.locator('.oxd-input-field-error-message');
  }

  /**
   * Confirmation message after a reset request. The expected text lives in test-data.
   * The demo can be slow to answer, so match the message text rather than a heading role.
   */
  successMessage(text: string): Locator {
    return this.page.getByText(text);
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/auth/requestPasswordResetCode', { waitUntil: 'domcontentloaded' });
    await this.username.waitFor();
  }

  async submit(username: string): Promise<void> {
    if (username) await this.username.fill(username);
    // The demo server can hang on the reset request; do not block the click on navigation finishing.
    await this.resetButton.click({ noWaitAfter: true });
  }
}