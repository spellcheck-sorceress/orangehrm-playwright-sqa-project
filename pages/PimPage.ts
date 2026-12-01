import { Locator, Page } from '@playwright/test';

export interface EmployeeInput {
  firstName: string;
  lastName: string;
  middleName?: string;
  employeeId?: string;
}

export class PimPage {
  // Add Employee form
  readonly firstName: Locator;
  readonly middleName: Locator;
  readonly lastName: Locator;
  readonly employeeId: Locator;
  readonly saveButton: Locator;
  readonly fieldErrors: Locator;
  readonly toast: Locator;
  readonly personalDetailsHeading: Locator;
  // Employee list
  readonly nameFilter: Locator;
  readonly searchButton: Locator;
  readonly resultRows: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.locator('input[name="firstName"]');
    this.middleName = page.locator('input[name="middleName"]');
    this.lastName = page.locator('input[name="lastName"]');
    this.employeeId = page.locator('.oxd-input-group:has(label:text-is("Employee Id")) input');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.fieldErrors = page.locator('.oxd-input-field-error-message');
    this.toast = page.locator('.oxd-toast');
    this.personalDetailsHeading = page.getByRole('heading', { name: 'Personal Details' });
    this.nameFilter = page.locator('.oxd-input-group:has(label:text-is("Employee Name")) input');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resultRows = page.locator('.oxd-table-body .oxd-table-card');
  }

  /** "No Records Found" notice shown for an empty search; the expected text lives in test-data. */
  noRecordsMessage(text: string): Locator {
    return this.page.getByText(text).first();
  }

  async gotoAddEmployee(): Promise<void> {
    await this.page.goto('/web/index.php/pim/addEmployee', { waitUntil: 'domcontentloaded' });
    await this.firstName.waitFor();
  }

  async gotoEmployeeList(): Promise<void> {
    await this.page.goto('/web/index.php/pim/viewEmployeeList', { waitUntil: 'domcontentloaded' });
    await this.nameFilter.waitFor();
  }

  async fillEmployee(emp: Partial<EmployeeInput>): Promise<void> {
    if (emp.firstName) await this.firstName.fill(emp.firstName);
    if (emp.middleName) await this.middleName.fill(emp.middleName);
    if (emp.lastName) await this.lastName.fill(emp.lastName);
    if (emp.employeeId !== undefined) {
      await this.employeeId.fill('');
      await this.employeeId.fill(emp.employeeId);
    }
  }

  async addEmployee(emp: Partial<EmployeeInput>): Promise<void> {
    await this.fillEmployee(emp);
    await this.saveButton.click();
  }

  async searchByName(name: string): Promise<void> {
    await this.nameFilter.fill(name);
    await this.searchButton.click();
  }

  async fieldErrorTexts(): Promise<string> {
    return (await this.fieldErrors.allTextContents()).map((t) => t.trim()).join(' | ');
  }
}
