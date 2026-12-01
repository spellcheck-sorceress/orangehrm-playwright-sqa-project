import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

interface Row {
  id: string;
  status: 'Pass' | 'Fail' | 'Skipped';
  actual: string;
  durationMs: number;
  retries: number;
  file: string;
}

const stripAnsi = (s: string) => s.replace(/\u001b\[[0-9;]*m/g, '');

/** Writes one JSON file per project (reports/results-<project>.json) keyed by test title (= Test Case ID). */
export default class ResultsReporter implements Reporter {
  private results = new Map<string, Map<string, Row>>();

  onTestEnd(test: TestCase, result: TestResult): void {
    const project = test.parent.project()?.name ?? 'default';
    const actualNote = result.annotations.find((a) => a.type === 'actual')?.description
      ?? test.annotations.find((a) => a.type === 'actual')?.description;

    let status: Row['status'] = result.status === 'passed' ? 'Pass' : 'Fail';
    if (result.status === 'skipped') status = 'Skipped';

    let actual = actualNote ?? (status === 'Pass' ? 'Application behaved as expected.' : '');
    if (status === 'Fail') {
      const err = stripAnsi(result.error?.message ?? 'Test failed').split('\n').filter(Boolean).slice(0, 3).join(' | ');
      actual = (actualNote ? actualNote + ' — ' : '') + 'Failure: ' + err;
    }

    if (!this.results.has(project)) this.results.set(project, new Map());
    // onTestEnd fires per attempt; the last attempt overwrites earlier ones.
    this.results.get(project)!.set(test.title, {
      id: test.title,
      status,
      actual: actual.slice(0, 500),
      durationMs: result.duration,
      retries: result.retry,
      // Always use "/" so the path reads the same on Windows, macOS and Linux (it ends up in the Excel Remarks).
      file: path.relative(process.cwd(), test.location.file).split(path.sep).join('/'),
    });
  }

  onEnd(): void {
    fs.mkdirSync('reports', { recursive: true });
    for (const [project, rows] of this.results) {
      fs.writeFileSync(
        path.join('reports', `results-${project}.json`),
        JSON.stringify({ project, generatedAt: new Date().toISOString(), results: [...rows.values()] }, null, 2),
      );
    }
  }
}
