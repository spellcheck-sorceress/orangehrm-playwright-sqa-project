// Shared by build-excel.js and update-excel.js: (re)writes the "Summary" sheet.
// The formulas are stored together with their calculated values ("result"), so the totals also show
// in viewers that do not recalculate formulas (file previews, some mobile apps, scripts reading the file).
// Excel itself still recalculates everything when the workbook is opened.
const TYPES = ['Positive', 'Negative', 'BVA'];

/** rows: [{ type, status }] -> { Positive: { total, pass, fail }, Negative: {...}, BVA: {...} } */
function countByType(rows) {
  const counts = Object.fromEntries(TYPES.map((t) => [t, { total: 0, pass: 0, fail: 0 }]));
  for (const { type, status } of rows) {
    const c = counts[type];
    if (!c) continue;
    c.total++;
    if (status === 'Pass') c.pass++;
    else if (status === 'Fail') c.fail++;
  }
  return counts;
}

function writeSummary(wb, title, counts) {
  const old = wb.getWorksheet('Summary');
  if (old) wb.removeWorksheet(old.id);

  const sm = wb.addWorksheet('Summary');
  sm.columns = [{ width: 22 }, { width: 12 }, { width: 12 }, { width: 12 }, { width: 12 }];
  sm.addRow([title]).font = { bold: true };
  sm.addRow([]);
  sm.addRow(['Test Type', 'Total', 'Pass', 'Fail', 'Not Run']).font = { bold: true };

  const sum = { total: 0, pass: 0, fail: 0 };
  TYPES.forEach((type, i) => {
    const r = i + 4;
    const c = counts[type];
    sum.total += c.total;
    sum.pass += c.pass;
    sum.fail += c.fail;
    sm.addRow([
      type,
      { formula: `COUNTIF('Test Cases'!C:C,A${r})`, result: c.total },
      { formula: `COUNTIFS('Test Cases'!C:C,A${r},'Test Cases'!I:I,"Pass")`, result: c.pass },
      { formula: `COUNTIFS('Test Cases'!C:C,A${r},'Test Cases'!I:I,"Fail")`, result: c.fail },
      { formula: `B${r}-C${r}-D${r}`, result: c.total - c.pass - c.fail },
    ]);
  });
  sm.addRow([
    'Total',
    { formula: 'SUM(B4:B6)', result: sum.total },
    { formula: 'SUM(C4:C6)', result: sum.pass },
    { formula: 'SUM(D4:D6)', result: sum.fail },
    { formula: 'SUM(E4:E6)', result: sum.total - sum.pass - sum.fail },
  ]).font = { bold: true };

  wb.calcProperties.fullCalcOnLoad = true;
}

module.exports = { TYPES, countByType, writeSummary };
