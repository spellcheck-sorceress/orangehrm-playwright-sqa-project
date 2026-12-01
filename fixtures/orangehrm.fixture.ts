import { test as base, expect } from '@playwright/test';
import { HrmLoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { HrmForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { PimPage } from '../pages/PimPage';
import { AdminPage } from '../pages/AdminPage';
import { ENV } from '../config/env';

type Fixtures = {
  loginPage: HrmLoginPage;
  dashboardPage: DashboardPage;
  forgotPasswordPage: HrmForgotPasswordPage;
  pimPage: PimPage;
  adminPage: AdminPage;
  /** Logs in with the demo admin account and returns the dashboard page object. */
  loggedInDashboard: DashboardPage;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new HrmLoginPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  forgotPasswordPage: async ({ page }, use) => use(new HrmForgotPasswordPage(page)),
  pimPage: async ({ page }, use) => use(new PimPage(page)),
  adminPage: async ({ page }, use) => use(new AdminPage(page)),

  loggedInDashboard: async ({ page, loginPage, dashboardPage }, use) => {
    await loginPage.goto();
    await loginPage.login(ENV.orangehrm.username, ENV.orangehrm.password);
    await expect(page).toHaveURL(/dashboard/);
    await use(dashboardPage);
  },
});

export { expect };
