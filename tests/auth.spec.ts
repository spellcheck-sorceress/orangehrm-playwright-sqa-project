import { test, expect } from '../fixtures/orangehrm.fixture';
import { ENV } from '../config/env';
import { recordActual } from '../utils/reporting';
import data from '../test-data/orangehrm.json';

test.describe('OrangeHRM - Login / Logout / Forgot password', () => {
  // ---------------- POSITIVE ----------------
  test('TC_01_Login_ValidCredentials', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.goto();
    await loginPage.login(ENV.orangehrm.username, ENV.orangehrm.password);
    await expect(page).toHaveURL(/dashboard/);
    await expect(dashboardPage.breadcrumbTitle).toHaveText(data.pageTitles.dashboard);
    recordActual('Login succeeded; Dashboard page displayed.');
  });

  test('TC_02_Logout_Success', async ({ page, loggedInDashboard }) => {
    await loggedInDashboard.logout();
    await expect(page).toHaveURL(/auth\/login/);
    recordActual('User logged out; redirected to the Login page.');
  });

  test('TC_09_ForgotPassword_ValidUsername', async ({ loginPage, forgotPasswordPage }) => {
    await loginPage.goto();
    await loginPage.forgotLink.click();
    await expect(forgotPasswordPage.username).toBeVisible();
    await forgotPasswordPage.submit(ENV.orangehrm.username);
    await expect(forgotPasswordPage.successMessage(data.messages.resetLinkSent)).toBeVisible({ timeout: 40_000 });
    recordActual('"Reset Password link sent successfully" confirmation displayed.');
  });

  // ---------------- NEGATIVE ----------------
  test('TC_11_Login_InvalidPassword', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(ENV.orangehrm.username, data.login.wrongPassword);
    await expect(loginPage.errorAlert).toHaveText(data.messages.invalidCredentials);
    await expect(page).toHaveURL(/auth\/login/);
    recordActual((await loginPage.errorAlert.innerText()).trim());
  });

  test('TC_12_Login_InvalidUsername', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(data.login.wrongUsername, ENV.orangehrm.password);
    await expect(loginPage.errorAlert).toHaveText(data.messages.invalidCredentials);
    recordActual((await loginPage.errorAlert.innerText()).trim());
  });

  test('TC_13_Login_EmptyCredentials', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('', '');
    await expect(loginPage.fieldErrors).toHaveCount(2);
    await expect(loginPage.fieldErrors.first()).toHaveText(data.messages.required);
    await expect(loginPage.fieldErrors.nth(1)).toHaveText(data.messages.required);
    recordActual(`Field errors shown: ${await loginPage.fieldErrorTexts()}`);
  });

  test('TC_14_Login_EmptyUsername', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('', ENV.orangehrm.password);
    await expect(loginPage.fieldErrors).toHaveCount(1);
    await expect(loginPage.fieldErrors.first()).toHaveText(data.messages.required);
    recordActual(`Field error shown: ${await loginPage.fieldErrorTexts()}`);
  });

  test('TC_15_Login_EmptyPassword', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(ENV.orangehrm.username, '');
    await expect(loginPage.fieldErrors).toHaveCount(1);
    await expect(loginPage.fieldErrors.first()).toHaveText(data.messages.required);
    recordActual(`Field error shown: ${await loginPage.fieldErrorTexts()}`);
  });

  test('TC_16_Login_SQLInjectionAttempt', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(data.login.sqlInjection, data.login.sqlInjection);
    await expect(loginPage.errorAlert).toHaveText(data.messages.invalidCredentials);
    await expect(page).not.toHaveURL(/dashboard/);
    recordActual((await loginPage.errorAlert.innerText()).trim() + ' (no access granted).');
  });

  test('TC_20_ForgotPassword_EmptyUsername', async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.goto();
    await forgotPasswordPage.submit('');
    await expect(forgotPasswordPage.fieldErrors.first()).toHaveText(data.messages.required);
    recordActual(`Field error shown: ${(await forgotPasswordPage.fieldErrors.first().innerText()).trim()}`);
  });
});
