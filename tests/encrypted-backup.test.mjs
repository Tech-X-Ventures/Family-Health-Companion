// Family Health Companion password-encrypted backup + self-hosted fonts
// (security round 3). Run: node --test tests/encrypted-backup.test.mjs
// The crypto helpers and the H4 sanitizer are extracted verbatim from
// docs/index.html so the tests exercise the exact code the app ships.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = readFileSync(join(root, 'docs', 'index.html'), 'utf8');

function extract(startMarker, endMarker) {
  const a = app.indexOf(startMarker);
  const b = app.indexOf(endMarker, a);
  assert.ok(a >= 0 && b > a, `markers not found: ${startMarker} .. ${endMarker}`);
  return app.slice(a, b);
}

const encCode = extract('/* ENC-BACKUP-BEGIN', '/* ENC-BACKUP-END */');
const sanitizeCode = extract('var SAFE_ID_RE', '/* ---------- dates ---------- */');

const factory = new Function(`
  "use strict";
  var REL_KEYS = ["relSelf","relSpouse","relFather","relMother","relSon","relDaughter","relGrandfather","relGrandmother","relBrother","relSister","relOther"];
  var UIP = [{ key: "bcg" }];
  function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function todayStr(){ return new Date().toISOString().slice(0, 10); }
  function defaultState(){
    return { lang:"en", members:[], medicines:[], doseLog:[], vaccines:{}, appointments:[], reports:[], vitals:[] };
  }
  ${sanitizeCode}
  ${encCode}
  return { encryptBackupText, decryptBackupEnvelope, isEncryptedBackup,
           backupPasswordStrength, sanitizeBackup, ENC_BACKUP_ITERATIONS };
`);
const B = factory();

const sampleState = {
  lang: 'hi',
  members: [{ id: 'm1', name: 'रमेश कुमार', relation: 'relFather', dob: '1960-01-02', gender: 'male' }],
  medicines: [{ id: 'med1', memberId: 'm1', name: 'Paracetamol 500', dose: '1 tablet', times: ['08:00'], start: '2026-12-01', end: '', freq: 'daily', notes: '', stock: null }],
  doseLog: [], vaccines: {}, appointments: [], reports: [], vitals: [],
};
const PASSWORD = 'Correct-Horse-42!';

test('envelope is versioned AES-GCM + PBKDF2 >= 210k with random salt/IV', async () => {
  const env1 = await B.encryptBackupText(JSON.stringify(sampleState), PASSWORD);
  const env2 = await B.encryptBackupText(JSON.stringify(sampleState), PASSWORD);
  assert.equal(env1.format, 'family-health-companion-backup');
  assert.equal(env1.version, 1);
  assert.equal(env1.encrypted, true);
  assert.equal(env1.kdf.name, 'PBKDF2');
  assert.equal(env1.kdf.hash, 'SHA-256');
  assert.ok(env1.kdf.iterations >= 210000, `iterations ${env1.kdf.iterations} < 210000`);
  assert.equal(env1.cipher.name, 'AES-GCM');
  assert.ok(Buffer.from(env1.kdf.salt, 'base64').length >= 16);
  assert.ok(Buffer.from(env1.cipher.iv, 'base64').length >= 12);
  assert.notEqual(env1.kdf.salt, env2.kdf.salt, 'salt must be random per file');
  assert.notEqual(env1.cipher.iv, env2.cipher.iv, 'IV must be random per file');
  assert.ok(!JSON.stringify(env1).includes('Paracetamol'), 'plaintext leaks into envelope');
  assert.ok(B.isEncryptedBackup(env1));
});

test('round-trip: encrypt -> decrypt -> H4 sanitizer keeps the data', async () => {
  const env = await B.encryptBackupText(JSON.stringify(sampleState), PASSWORD);
  const plain = await B.decryptBackupEnvelope(env, PASSWORD);
  const clean = B.sanitizeBackup(JSON.parse(plain));
  assert.ok(clean, 'sanitizer rejected decrypted backup');
  assert.equal(clean.members[0].name, 'रमेश कुमार');
  assert.equal(clean.medicines[0].name, 'Paracetamol 500');
  assert.equal(clean.lang, 'hi');
});

test('wrong password fails cleanly (no partial plaintext)', async () => {
  const env = await B.encryptBackupText(JSON.stringify(sampleState), PASSWORD);
  await assert.rejects(() => B.decryptBackupEnvelope(env, 'wrong-password-1'));
});

test('tampered ciphertext and tampered header both fail', async () => {
  const env = await B.encryptBackupText(JSON.stringify(sampleState), PASSWORD);
  const badData = { ...env, data: Buffer.from('x'.repeat(64)).toString('base64') };
  await assert.rejects(() => B.decryptBackupEnvelope(badData, PASSWORD));
  const badIter = { ...env, kdf: { ...env.kdf, iterations: env.kdf.iterations + 1 } };
  await assert.rejects(() => B.decryptBackupEnvelope(badIter, PASSWORD));
  const badVersion = { ...env, version: 99 };
  await assert.rejects(() => B.decryptBackupEnvelope(badVersion, PASSWORD));
  const dosIter = { ...env, kdf: { ...env.kdf, iterations: 999999999 } };
  await assert.rejects(() => B.decryptBackupEnvelope(dosIter, PASSWORD));
});

test('old plain backups are not mistaken for encrypted and still import', () => {
  assert.equal(B.isEncryptedBackup(sampleState), false);
  assert.equal(B.isEncryptedBackup(null), false);
  assert.equal(B.isEncryptedBackup({ encrypted: true }), false);
  const clean = B.sanitizeBackup(JSON.parse(JSON.stringify(sampleState)));
  assert.ok(clean);
  assert.equal(clean.members.length, 1);
});

test('sanitizer still strips hostile fields after decrypt', async () => {
  const hostile = JSON.parse(JSON.stringify(sampleState));
  hostile.members[0].name = '<img src=x onerror=alert(1)>';
  hostile.reports = [{ id: 'r1', memberId: 'm1', title: 'x', kind: 'report',
    fileData: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' }];
  hostile.evil = 'drop me';
  const env = await B.encryptBackupText(JSON.stringify(hostile), PASSWORD);
  const clean = B.sanitizeBackup(JSON.parse(await B.decryptBackupEnvelope(env, PASSWORD)));
  assert.ok(clean);
  assert.equal(clean.evil, undefined);
  assert.equal(clean.reports[0].fileData, null, 'SVG data URL must be dropped');
});

test('password strength: short blocked, weak warned, strong ok', () => {
  assert.equal(B.backupPasswordStrength('abc123'), 'short');
  assert.equal(B.backupPasswordStrength(''), 'short');
  assert.equal(B.backupPasswordStrength('password'), 'weak');
  assert.equal(B.backupPasswordStrength('Password1'), 'weak');
  assert.equal(B.backupPasswordStrength(PASSWORD), 'ok');
});

test('UI wiring: encrypted export/import, plain option, both languages', () => {
  for (const needle of [
    'exportEncryptedBackup', 'openBackupPw("import", parsed)',
    'Download password-protected backup', 'पासवर्ड वाला बैकअप डाउनलोड करें',
    'Wrong password, or the file is damaged', 'पासवर्ड गलत है',
    'The two passwords do not match', 'दोनों पासवर्ड एक जैसे नहीं हैं',
    'backupPwBack', 'bpPw2',
  ]) assert.ok(app.includes(needle), `missing UI piece: ${needle}`);
  // Plain export remains, behind its unencrypted warning.
  assert.ok(app.includes('this backup file is not encrypted (plain export'));
  assert.ok(app.includes('function exportBackup()'));
});

test('fonts are self-hosted: no Google origins, local files are real woff2', () => {
  assert.ok(!app.includes('fonts.googleapis.com'), 'Google Fonts CSS still referenced');
  assert.ok(!app.includes('fonts.gstatic.com'), 'Google Fonts files still referenced');
  assert.ok(app.includes("font-src 'self'"), 'CSP font-src is not self-only');
  const faces = [...app.matchAll(/url\("fonts\/([^"]+\.woff2)"\)/g)].map((m) => m[1]);
  assert.equal(faces.length, 18, `expected 18 @font-face files, got ${faces.length}`);
  for (const name of faces) {
    const path = join(root, 'docs', 'fonts', name);
    assert.ok(existsSync(path), `missing font file ${name}`);
    const head = readFileSync(path).subarray(0, 4).toString('latin1');
    assert.equal(head, 'wOF2', `${name} is not a woff2 file`);
  }
  assert.ok(app.includes('font-family:"Mukta"'));
  assert.ok(app.includes('font-family:"Tiro Devanagari Hindi"'));
});
