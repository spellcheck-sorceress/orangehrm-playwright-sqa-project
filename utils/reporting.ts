import { test } from '@playwright/test';

/**
 * Stores what the application actually did (e.g. the error text shown on screen).
 * The custom reporter copies it into reports/results-<project>.json and the Excel updater
 * writes it to the "Actual Result" column.
 */
export function recordActual(text: string): void {
  test.info().annotations.push({ type: 'actual', description: text.replace(/\s+/g, ' ').trim() });
}
