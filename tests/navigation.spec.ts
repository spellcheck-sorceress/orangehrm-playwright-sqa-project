import { test, expect } from '../fixtures/orangehrm.fixture';
import { recordActual } from '../utils/reporting';
import data from '../test-data/orangehrm.json';

test.describe('OrangeHRM - Dashboard & Navigation', () => {
  test('TC_03_Dashboard_WidgetsDisplayed', async ({ loggedInDashboard }) => {
    await expect(loggedInDashboard.widgets.first()).toBeVisible();
    const count = await loggedInDashboard.widgets.count();
    expect(count).toBeGreaterThan(0);
    recordActual(`Dashboard shows ${count} widget(s).`);
  });

  test('TC_04_Navigation_PIMModule', async ({ page, loggedInDashboard }) => {
    await loggedInDashboard.openMenu(data.menu.pim);
    await expect(page).toHaveURL(/pim\/viewEmployeeList/);
    await expect(loggedInDashboard.breadcrumbTitle).toHaveText(data.pageTitles.pim);
    recordActual('PIM module opened; Employee List displayed.');
  });

  test('TC_05_Navigation_AdminModule', async ({ page, loggedInDashboard, adminPage }) => {
    await loggedInDashboard.openMenu(data.menu.admin);
    await expect(page).toHaveURL(/admin\/viewSystemUsers/);
    await expect(adminPage.systemUsersHeading).toBeVisible();
    recordActual('Admin module opened; System Users list displayed.');
  });

  test('TC_10_MyInfo_PersonalDetails', async ({ page, loggedInDashboard, pimPage }) => {
    await loggedInDashboard.openMenu(data.menu.myInfo);
    await expect(page).toHaveURL(/pim\/viewPersonalDetails/);
    await expect(pimPage.personalDetailsHeading).toBeVisible();
    recordActual('My Info opened; Personal Details form displayed.');
  });
});
