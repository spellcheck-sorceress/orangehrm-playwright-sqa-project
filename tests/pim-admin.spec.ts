import { test, expect } from '../fixtures/orangehrm.fixture';
import { randomString, uniqueNumericId } from '../utils/data-generator';
import { recordActual } from '../utils/reporting';
import data from '../test-data/orangehrm.json';

const uniqueLastName = () => `${data.employee.lastNamePrefix}${randomString(5)}`;
// Builds a first name of the requested length from the boundary filler character in test-data.
const firstNameOfLength = (length: number) => data.bva.fillChar.repeat(length);

test.describe('OrangeHRM - PIM (Employees) & Admin (Users)', () => {
  test.beforeEach(async ({ loggedInDashboard }) => {
    await expect(loggedInDashboard.breadcrumbTitle).toBeVisible();
  });

  // ---------------- POSITIVE ----------------
  test('TC_06_PIM_AddEmployee_ValidData', async ({ page, pimPage }) => {
    await pimPage.gotoAddEmployee();
    await pimPage.addEmployee({ firstName: data.employee.firstName, lastName: uniqueLastName() });
    await expect(pimPage.toast).toContainText(data.messages.saved);
    await expect(page).toHaveURL(/viewPersonalDetails/);
    recordActual('Employee saved; "Successfully Saved" toast shown and Personal Details page opened.');
  });

  test('TC_07_PIM_SearchEmployee_ByName', async ({ pimPage }) => {
    const lastName = uniqueLastName();
    await pimPage.gotoAddEmployee();
    await pimPage.addEmployee({ firstName: data.employee.firstName, lastName });
    await expect(pimPage.toast).toContainText(data.messages.saved);

    await pimPage.gotoEmployeeList();
    await pimPage.searchByName(`${data.employee.firstName} ${lastName}`);
    await expect(pimPage.resultRows.first()).toContainText(lastName);
    recordActual(`Employee list returned ${await pimPage.resultRows.count()} record(s) matching "${lastName}".`);
  });

  test('TC_08_Admin_SearchUser_ByUsername', async ({ adminPage }) => {
    const username = data.adminUser.searchUsername;
    await adminPage.goto();
    await adminPage.searchByUsername(username);
    await expect(adminPage.resultRows.first()).toContainText(username);
    recordActual(`System Users list returned ${await adminPage.resultRows.count()} record(s) for "${username}".`);
  });

  // ---------------- NEGATIVE ----------------
  test('TC_17_PIM_AddEmployee_EmptyFirstName', async ({ page, pimPage }) => {
    await pimPage.gotoAddEmployee();
    await pimPage.addEmployee({ lastName: uniqueLastName() });
    await expect(pimPage.fieldErrors.first()).toHaveText(data.messages.required);
    await expect(page).not.toHaveURL(/viewPersonalDetails/); // employee was not saved
    recordActual(`Validation shown: ${await pimPage.fieldErrorTexts()}`);
  });

  test('TC_18_PIM_AddEmployee_EmptyLastName', async ({ page, pimPage }) => {
    await pimPage.gotoAddEmployee();
    await pimPage.addEmployee({ firstName: data.employee.firstName });
    await expect(pimPage.fieldErrors.first()).toHaveText(data.messages.required);
    await expect(page).not.toHaveURL(/viewPersonalDetails/); // employee was not saved
    recordActual(`Validation shown: ${await pimPage.fieldErrorTexts()}`);
  });

  test('TC_19_PIM_SearchEmployee_NoRecords', async ({ pimPage }) => {
    await pimPage.gotoEmployeeList();
    await pimPage.searchByName(data.employee.noMatchName);
    await expect(pimPage.noRecordsMessage(data.messages.noRecords)).toBeVisible();
    recordActual('"No Records Found" message displayed.');
  });

  // ---------------- BVA ----------------
  // Boundaries from OrangeHRM validation (values in test-data/orangehrm.json -> "bva"):
  // First Name 1-30 chars (required); Employee Id max 10 chars.
  test('TC_21_BVA_FirstName_1Char_Valid', async ({ page, pimPage }) => {
    await pimPage.gotoAddEmployee();
    await pimPage.addEmployee({ firstName: firstNameOfLength(data.bva.firstName.min), lastName: uniqueLastName() });
    await expect(pimPage.toast).toContainText(data.messages.saved);
    await expect(page).toHaveURL(/viewPersonalDetails/);
    recordActual('1-character first name (minimum) accepted; employee saved.');
  });

  test('TC_22_BVA_FirstName_30Chars_Valid', async ({ page, pimPage }) => {
    await pimPage.gotoAddEmployee();
    await pimPage.addEmployee({ firstName: firstNameOfLength(data.bva.firstName.max), lastName: uniqueLastName() });
    await expect(pimPage.toast).toContainText(data.messages.saved);
    await expect(page).toHaveURL(/viewPersonalDetails/);
    recordActual('30-character first name (maximum) accepted; employee saved.');
  });

  test('TC_23_BVA_FirstName_31Chars_Invalid', async ({ page, pimPage }) => {
    await pimPage.gotoAddEmployee();
    await pimPage.addEmployee({ firstName: firstNameOfLength(data.bva.firstName.overMax), lastName: uniqueLastName() });
    await expect(pimPage.fieldErrors.first()).toHaveText(data.messages.nameMax);
    await expect(page).not.toHaveURL(/viewPersonalDetails/); // employee was not saved
    recordActual(`31-character first name rejected: ${await pimPage.fieldErrorTexts()}`);
  });

  test('TC_24_BVA_EmployeeId_10Chars_Valid', async ({ page, pimPage }) => {
    await pimPage.gotoAddEmployee();
    await pimPage.addEmployee({
      firstName: data.employee.firstName,
      lastName: uniqueLastName(),
      employeeId: uniqueNumericId(data.bva.employeeId.max),
    });
    await expect(pimPage.toast).toContainText(data.messages.saved);
    await expect(page).toHaveURL(/viewPersonalDetails/);
    recordActual('10-character Employee Id (maximum) accepted; employee saved.');
  });

  test('TC_25_BVA_EmployeeId_11Chars_Invalid', async ({ page, pimPage }) => {
    await pimPage.gotoAddEmployee();
    await pimPage.addEmployee({
      firstName: data.employee.firstName,
      lastName: uniqueLastName(),
      employeeId: uniqueNumericId(data.bva.employeeId.overMax),
    });
    await expect(pimPage.fieldErrors.first()).toHaveText(data.messages.idMax);
    await expect(page).not.toHaveURL(/viewPersonalDetails/); // employee was not saved
    recordActual(`11-character Employee Id rejected: ${await pimPage.fieldErrorTexts()}`);
  });
});
