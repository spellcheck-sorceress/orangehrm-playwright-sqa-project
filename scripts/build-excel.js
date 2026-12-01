// Builds one Excel workbook per site from test-cases/*.json  ->  excel/*.xlsx
// Actual Result and Status are intentionally left blank (filled later by update-excel.js).
// WARNING: this overwrites excel/<file>.xlsx, including any execution results already written into it.
//          Run `npm run excel:update` afterwards to fill the results in again.
const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');
const { countByType, writeSummary } = require('./excel-summary');

const HEADERS = [
  ['Test Case ID', 38], ['Test Scenario', 42], ['Test Type', 12], ['Preconditions', 36], ['Test Steps', 52],
  ['Test Data', 38], ['Expected Result', 48], ['Actual Result', 40], ['Status', 11], ['Remarks', 34],
];
const TYPE_FILL = { Positive: 'FFE2F0D9', Negative: 'FFFCE4D6', BVA: 'FFDDEBF7' };

async function build(jsonFile) {
  const def = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Test Cases', { views: [{ state: 'frozen', ySplit: 1 }] });

  ws.columns = HEADERS.map(([header, width]) => ({ header, width }));
  const head = ws.getRow(1);
  head.height = 24;
  head.eachCell((c) => {
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
    c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  });

  for (const tc of def.cases) {
    const row = ws.addRow([
      tc.id, tc.scenario, tc.type, tc.pre,
      tc.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'),
      tc.data, tc.expected, '', '', tc.remarks || '',
    ]);
    row.alignment = { vertical: 'top', wrapText: true };
    row.getCell(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TYPE_FILL[tc.type] } };
    row.getCell(3).alignment = { vertical: 'top', horizontal: 'center' };
    row.getCell(9).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Pass,Fail"'] };
  }

  const border = { style: 'thin', color: { argb: 'FFBFBFBF' } };
  ws.eachRow((row) => row.eachCell((c) => { c.border = { top: border, left: border, bottom: border, right: border }; }));
  ws.autoFilter = { from: 'A1', to: 'J1' };

  // Summary sheet: nothing executed yet, so every case is "Not Run".
  writeSummary(wb, `${def.site} - ${def.url}`, countByType(def.cases.map((c) => ({ type: c.type, status: '' }))));

  fs.mkdirSync('excel', { recursive: true });
  const out = path.join('excel', def.file);
  await wb.xlsx.writeFile(out);
  console.log(`Created ${out} (${def.cases.length} test cases)`);
}

(async () => {
  for (const f of fs.readdirSync('test-cases').filter((n) => n.endsWith('.json'))) {
    await build(path.join('test-cases', f));
  }
})();
