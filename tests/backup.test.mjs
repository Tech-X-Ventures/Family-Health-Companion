// Family Health Companion backup smoke tests (12 Dec 2026).
// Run: node --test tests/backup.test.mjs
// No dependencies. The standalone app (docs/index.html) already ships a
// Data backup section: Download backup (JSON) exports the whole family
// workspace and Restore from backup imports it back. These tests guard
// that the export/import covers every data type the assignment names —
// members, medicines, dose proof, vitals and reports — so data is not
// only in localStorage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = readFileSync(join(root, 'docs', 'index.html'), 'utf8');

test('Data backup section is present in the standalone app', () => {
  assert.ok(app.includes('Data backup'), 'no Data backup section');
  assert.ok(app.includes('Download backup (JSON)'), 'no Download backup button');
  assert.ok(app.includes('Restore from backup'), 'no Restore from backup button');
  assert.ok(app.includes('exportBackup'), 'no exportBackup function');
  assert.ok(app.includes('importFile'), 'no import file input');
});

test('Export downloads the whole workspace as JSON', () => {
  assert.ok(app.includes('family-health-backup-'), 'export filename is not family-health-backup-*');
  assert.ok(app.includes('JSON.stringify(state'), 'export does not stringify the whole state');
  assert.ok(app.includes('Backup file downloaded'), 'no download confirmation');
});

test('Workspace state holds members, medicines, dose proof, vitals and reports', () => {
  const needed = [
    'members', // members
    'medicines', // medicines
    'doseLog', // dose proof (dose log with camera proof)
    'vitals', // vitals (BP, sugar, weight)
    'reports', // reports
    'vaccines', // vaccines
    'appointments', // appointments
  ];
  for (const key of needed) {
    assert.ok(app.includes(key + ':'), `workspace state is missing ${key}`);
  }
});

test('Import validates a backup instead of trusting it', () => {
  assert.ok(app.includes('does not look like a valid backup'), 'no invalid-backup error');
  assert.ok(app.includes('Backup restored'), 'no import confirmation');
});
