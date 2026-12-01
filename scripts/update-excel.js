// Copies execution results (reports/results-<project>.json) into the Excel files:
// Actual Result (col H), Status (col I) and Remarks (col J), then refreshes the Summary sheet.
// Usage: npm test && npm run excel:update
//
// Optional per-case fields in test-cases/*.json for a documented, reproducible failure:
//   "knownIssue":   text appended to Remarks, only while the test is failing
//   "manualActual": text used as Actual Result instead of the raw automation error, only while the test is failing
// This keeps a manual observation (e.g. the demo server answering 504) from being overwritten on every re-run.
const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');
const { countByType, writeSummary } = require('./excel-summary');

const COL = { id: 1, type: 3, actual: 8, status: 9, remarks: 10 };
const trimDot = (s) => s.trim().replace(/\.+$/, '');

async function update(jsonFile) {
  const def = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
  const resultsFile = path.join('reports', `results-${def.project}.json`);
  if (!fs.existsSync(resultsFile)) {
    console.warn(`Skipped ${def.file}: ${resultsFile} not found (run the tests first).`);
    return;
  }
  const { results, generatedAt } = JSON.parse(fs.readFileSync(resultsFile, 'utf8'));
  const byId = new Map(results.map((r) => [r.id, r]));
  const caseById = new Map(def.cases.map((c) => [c.id, c]));

  const file = path.join('excel', def.file);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.getWorksheet('Test Cases');

  let pass = 0, fail = 0, missing = 0;
  const rows = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const id = row.getCell(COL.id).value;
    const r = byId.get(id);
    const tc = caseById.get(id) || {};
    if (!r) {
      missing++;
    } else {
      const failed = r.status !== 'Pass';
      row.getCell(COL.actual).value = failed && tc.manualActual ? tc.manualActual : r.actual;
      row.getCell(COL.status).value = r.status;

      const specFile = String(r.file).replace(/\\/g, '/'); // results written on Windows contain backslashes
      const retryText = r.retries
        ? `; ${failed ? 'failed' : 'passed'} after ${r.retries} ${r.retries === 1 ? 'retry' : 'retries'}`
        : '';
      const run = `Automated (${specFile}); ${(r.durationMs / 1000).toFixed(1)}s${retryText}; run ${generatedAt.slice(0, 10)}`;
      const notes = [tc.remarks, failed ? tc.knownIssue : ''].filter(Boolean).map(trimDot).join('. ');
      row.getCell(COL.remarks).value = notes ? `${notes}. ${run}` : run;

      // Give the Status cell its OWN style object. After readFile, cells with the same formatting share one
      // style object, so `cell.font = ...` / `cell.fill = ...` would repaint every cell that shares it
      // (that is what turned whole rows green, and the failing row's Status green, in earlier versions).
      const ok = r.status === 'Pass';
      const statusCell = row.getCell(COL.status);
      statusCell.style = {
        ...statusCell.style,
        font: { bold: true, color: { argb: ok ? 'FF006100' : 'FF9C0006' } },
        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: ok ? 'FFC6EFCE' : 'FFFFC7CE' } },
        alignment: { vertical: 'top', horizontal: 'center' },
      };
      ok ? pass++ : fail++;
    }
    rows.push({ type: row.getCell(COL.type).value, status: row.getCell(COL.status).value });
  });

  writeSummary(wb, `${def.site} - ${def.url}`, countByType(rows));
  await wb.xlsx.writeFile(file);
  console.log(`${def.file}: ${pass} Pass, ${fail} Fail, ${missing} without a result`);
}

(async () => {
  for (const f of fs.readdirSync('test-cases').filter((n) => n.endsWith('.json'))) {
    await update(path.join('test-cases', f));
  }
})();
