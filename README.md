# OrangeHRM – Manual Test Cases + Playwright Automation

Testing Project (2 phases) – website under test: **OrangeHRM Open Source Demo**
https://opensource-demo.orangehrmlive.com/ (demo login: `Admin` / `admin123`)

## Tool used

**Playwright Test** (TypeScript) with the **Page Object Model**, fixtures, a custom JSON reporter and the built-in HTML reporter. Excel is generated and updated with `exceljs`.

## Test cases (Phase 1)

25 test cases, defined in `test-cases/orangehrm.json` and exported to `excel/OrangeHRM_TestCases.xlsx`:

| Type | Count | IDs |
|---|---|---|
| Positive | 10 | TC_01 – TC_10 |
| Negative | 10 | TC_11 – TC_20 |
| Boundary Value Analysis | 5 | TC_21 – TC_25 |

Excel columns: Test Case ID, Test Scenario, Test Type, Preconditions, Test Steps, Test Data, Expected Result, Actual Result, Status, Remarks. Features covered: login/logout, forgot password, dashboard, navigation, PIM (add/search employee), Admin (search user), My Info.

All 25 are automated (Phase 2). The test title in each spec equals the Test Case ID, which is how results are mapped back to Excel.

## Prerequisites

- **Node.js 20 or newer** (required by Playwright 1.65) and npm
- Internet access (the tests run against the public demo site)

## Setup

```bash
npm install
npx playwright install chromium
```

## How to run

```bash
npm test                 # run all 25 tests (headless)
npx playwright test --headed          # watch the browser
npx playwright test tests/auth.spec.ts  # one file
npm run report           # open the HTML report
npm run typecheck        # TypeScript check
```

## Fill the Excel file with execution results

```bash
npm test
npm run excel:update     # writes Actual Result, Status (Pass/Fail) and Remarks into excel/OrangeHRM_TestCases.xlsx
```

`excel:update` also refreshes the Summary sheet (Pass / Fail counts per test type).

`npm run excel:build` regenerates a clean workbook (Actual Result / Status blank). **It overwrites the existing workbook, including results**, so run `npm run excel:update` again afterwards.

## Folder structure

```
config/        Site URL and credentials (env.ts)
pages/         Page Objects – locators and page actions only (Login, Dashboard, PIM, Admin, ForgotPassword)
fixtures/      Playwright fixtures: page objects + loggedInDashboard (login precondition)
tests/         Test specs (auth, navigation, pim-admin) – assertions only, no locators
test-data/     All test data and expected messages (orangehrm.json): invalid logins, employee names, menu and
               page titles, boundary values for BVA, expected messages
test-cases/    Manual test case definitions (source for the Excel file)
utils/         Reusable helpers (random/unique data generator, recordActual)
reporters/     Custom reporter that writes reports/results-orangehrm.json
reports/       Execution output: HTML report (reports/html), JSON results, traces of failures
scripts/       build-excel.js (create workbook), update-excel.js (write results into it), excel-summary.js (summary sheet)
excel/         OrangeHRM_TestCases.xlsx (test cases + execution results)
```

## Notes

- OrangeHRM is a shared public demo. It resets periodically and other people use it, so tests create uniquely named employees and never depend on existing data other than the default `Admin` user.
- The suite retries a failed test once to absorb demo-site slowness; the retry count is recorded in Remarks.
- **Known failure – TC_09_ForgotPassword_ValidUsername:** the demo server's "Reset Password" request answers with `504 Gateway Time-out` instead of the success message (reproduced manually as well), so this test is reported as **Fail**. This is a problem on the demo server, not in the test script. The explanation is stored as `knownIssue` / `manualActual` in `test-cases/orangehrm.json`, so it stays in the Excel file when `npm run excel:update` is run again. If the demo recovers, the test passes and these notes are no longer written.
