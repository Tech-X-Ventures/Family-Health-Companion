// Family Health Companion security regression tests (17 Dec 2026).
// Run: node --test tests/security.test.mjs
// Covers audit items H4 (crafted-backup stored XSS), M1 (upload/blob
// hardening), M2 (backup warning), M3 (CSP/referrer) and M5 (repo hygiene).
// The import sanitizer is extracted from docs/index.html and exercised
// directly, so these tests fail if the shipped code regresses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (...parts) => readFileSync(join(root, ...parts), 'utf8');
const app = read('docs', 'index.html');

// --- extract esc() + sanitizeBackup() + safeDataUrl() from the shipped app ---
const start = app.indexOf('function esc(');
const end = app.indexOf('/* ---------- dates ---------- */');
assert.ok(start >= 0 && end > start, 'sanitizer block not found in docs/index.html');
const block = app.slice(start, end);
let uidCounter = 0;
const factory = new Function(
  'REL_KEYS', 'UIP', 'uid', 'defaultState', 'todayStr',
  block + '\nreturn { esc, safeDataUrl, sanitizeBackup };',
);
const { esc, safeDataUrl, sanitizeBackup } = factory(
  ['relSelf', 'relSpouse', 'relOther'],
  [{ key: 'bcg' }, { key: 'opv0' }],
  () => 'gen' + (++uidCounter),
  () => ({ lang: 'en', members: [], medicines: [], doseLog: [], vaccines: {}, appointments: [], reports: [], vitals: [] }),
  () => '2026-12-17',
);

const JPEG = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
const PDF = 'data:application/pdf;base64,JVBERi0xLjQ=';

test('esc escapes HTML and attribute breakouts', () => {
  assert.equal(esc('<img src=x onerror="a">'), '&lt;img src=x onerror=&quot;a&quot;&gt;');
  assert.equal(esc("a'b"), 'a&#39;b');
});

test('safeDataUrl only allows raster images and (optionally) PDF', () => {
  assert.equal(safeDataUrl(JPEG, false), JPEG);
  assert.equal(safeDataUrl('data:image/png;base64,iVBORw0KGgo=', false) !== null, true);
  assert.equal(safeDataUrl('data:image/webp;base64,UklGRg==', false) !== null, true);
  assert.equal(safeDataUrl('data:image/gif;base64,R0lGODlh', false) !== null, true);
  assert.equal(safeDataUrl(PDF, true), PDF);
  assert.equal(safeDataUrl(PDF, false), null, 'PDF must not pass as a photo');
  assert.equal(safeDataUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=', true), null, 'SVG rejected');
  assert.equal(safeDataUrl('javascript:alert(1)', true), null);
  assert.equal(safeDataUrl('data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==', true), null);
  assert.equal(safeDataUrl('https://example.com/x.jpg', true), null);
  assert.equal(safeDataUrl('x" onerror="alert(1)', false), null);
  assert.equal(safeDataUrl(null, true), null);
  assert.equal(safeDataUrl(42, true), null);
});

test('a legit backup round-trips with ids, references and files intact', () => {
  const clean = sanitizeBackup({
    lang: 'hi',
    members: [{ id: 'm1abc', name: 'Ramesh', relation: 'relFather', dob: '1960-01-02', gender: 'male', phone: '+91 99999', bloodGroup: 'B+', allergies: 'Dust', emergencyName: '', emergencyPhone: '', doctorName: 'Dr. A', doctorPhone: '' }],
    medicines: [{ id: 'med1', memberId: 'm1abc', name: 'Metformin', dose: '500mg', times: ['08:00', '20:00'], start: '2026-12-01', end: '', freq: 'daily', notes: '', stock: 12 }],
    doseLog: [{ id: 'd1', medId: 'med1', memberId: 'm1abc', date: '2026-12-17', time: '08:00', confirmedAt: '2026-12-17T08:01:00.000Z', byId: 'm1abc', byName: 'Ramesh', photo: JPEG, capturedAt: '2026-12-17T08:00:30.000Z', verifyStatus: 'pending', verifiedBy: '' }],
    vaccines: { m1abc: { bcg: '1960-01-03' } },
    appointments: [{ id: 'a1', memberId: 'm1abc', doctor: 'Dr. A', place: 'Clinic', date: '2026-12-20', time: '10:00', reason: 'Checkup', done: false }],
    reports: [{ id: 'r1', memberId: 'm1abc', title: 'Blood test', kind: 'report', expiry: '', date: '2026-12-10', fileData: PDF, fileType: 'application/pdf', fileName: 'blood.pdf' }],
    vitals: [{ id: 'v1', memberId: 'm1abc', type: 'bp', date: '2026-12-17', at: '2026-12-17T08:00:00.000Z', sys: 120, dia: 80, value: null, ctx: 'random' }],
  });
  assert.ok(clean, 'legit backup was rejected');
  assert.equal(clean.lang, 'hi');
  assert.equal(clean.members[0].id, 'm1abc');
  assert.equal(clean.medicines[0].memberId, 'm1abc');
  assert.deepEqual(clean.medicines[0].times, ['08:00', '20:00']);
  assert.equal(clean.doseLog[0].photo, JPEG);
  assert.equal(clean.reports[0].fileData, PDF);
  assert.equal(clean.reports[0].fileType, 'application/pdf');
  assert.equal(clean.vaccines.m1abc.bcg, '1960-01-03');
  assert.equal(clean.vitals[0].sys, 120);
});

test('an old backup missing newer collections still imports', () => {
  const clean = sanitizeBackup({ members: [{ id: 'm1', name: 'Asha' }] });
  assert.ok(clean);
  assert.deepEqual(clean.medicines, []);
  assert.deepEqual(clean.vitals, []);
  assert.deepEqual(clean.vaccines, {});
  assert.equal(clean.lang, 'en');
});

test('a crafted backup cannot smuggle script through ids, photos or files', () => {
  const evilId = "x');alert(1);//";
  const clean = sanitizeBackup({
    lang: 'evil',
    members: [{ id: evilId, name: '<img src=x onerror=alert(1)>', relation: 'hax', dob: 'not-a-date', gender: 'x', bloodGroup: '<b>', phone: 12345, extra: 'drop me' }],
    medicines: [{ id: 'med"><svg onload=alert(1)>', memberId: evilId, name: 'M', times: ['08:00', '"><script>alert(1)</script>'], start: 'junk', freq: 'hourly', stock: '5' }],
    doseLog: [{ id: 'd1', medId: 'med"><svg onload=alert(1)>', memberId: evilId, date: '2026-12-17', time: '08:00', confirmedAt: 'junk', byId: evilId, byName: 'B', photo: 'x" onerror="alert(1)', capturedAt: null, verifyStatus: 'verified<script>', verifiedBy: '' }],
    vaccines: { [evilId]: { bcg: '2026-01-01', evilKey: '2026-01-01' }, 'bad key!': { bcg: '2026-01-01' } },
    appointments: [],
    reports: [
      { id: 'r1', memberId: evilId, title: 'R', kind: 'report', date: '2026-12-10', fileData: 'javascript:alert(1)', fileType: 'image/png', fileName: 'x.png' },
      { id: 'r2', memberId: evilId, title: 'R2', kind: 'prescription', date: '2026-12-10', fileData: 'data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+', fileType: 'image/svg+xml', fileName: 'x.svg' },
    ],
    vitals: [{ id: 'v1', memberId: evilId, type: 'evil', date: '2026-12-17', sys: '120' }],
    hacked: { nested: true },
  });
  assert.ok(clean, 'crafted backup should be cleaned, not crash');
  const member = clean.members[0];
  assert.match(member.id, /^[A-Za-z0-9_-]{1,64}$/, 'bad member id was not regenerated');
  assert.equal(member.relation, 'relOther');
  assert.equal(member.dob, '');
  assert.equal(member.phone, '', 'non-string phone must be dropped');
  assert.equal('extra' in member, false, 'unknown fields must be dropped');
  assert.equal('hacked' in clean, false);
  assert.equal(clean.lang, 'en');
  const med = clean.medicines[0];
  assert.match(med.id, /^[A-Za-z0-9_-]{1,64}$/);
  assert.equal(med.memberId, member.id, 'member reference must follow the regenerated id');
  assert.deepEqual(med.times, ['08:00']);
  assert.equal(med.freq, 'daily');
  assert.equal(med.stock, null);
  const dose = clean.doseLog[0];
  assert.equal(dose.medId, med.id, 'medicine reference must follow the regenerated id');
  assert.equal(dose.memberId, member.id);
  assert.equal(dose.photo, null, 'crafted photo must be dropped');
  assert.equal(dose.verifyStatus, null);
  assert.equal(clean.reports[0].fileData, null, 'javascript: file must be dropped');
  assert.equal(clean.reports[1].fileData, null, 'SVG file must be dropped');
  assert.equal(clean.reports[0].fileType, '', 'fileType must be derived, not trusted');
  assert.deepEqual(clean.vitals, [], 'unknown vital type must be dropped');
  assert.deepEqual(Object.keys(clean.vaccines), [member.id]);
  assert.deepEqual(clean.vaccines[member.id], { bcg: '2026-01-01' });
});

test('duplicate ids are regenerated so records stay addressable', () => {
  const clean = sanitizeBackup({
    members: [{ id: 'same', name: 'One' }, { id: 'same', name: 'Two' }],
  });
  assert.equal(clean.members[0].id, 'same');
  assert.notEqual(clean.members[1].id, 'same');
  assert.match(clean.members[1].id, /^[A-Za-z0-9_-]{1,64}$/);
});

test('non-backups are rejected', () => {
  assert.equal(sanitizeBackup(null), null);
  assert.equal(sanitizeBackup([]), null);
  assert.equal(sanitizeBackup({}), null);
  assert.equal(sanitizeBackup({ members: 'nope' }), null);
  assert.equal(sanitizeBackup({ members: [], medicines: {} }), null);
  assert.equal(sanitizeBackup({ members: [], vaccines: [] }), null);
  assert.equal(sanitizeBackup({ members: Array.from({ length: 1001 }, () => ({})) }), null);
});

test('rendering never interpolates photo/fileData/ids unescaped', () => {
  for (const bad of [
    `src="'+e.photo+'`, `src="'+d.entry.photo+'`, `src="'+r.fileData+'`,
    `href="'+r.fileData+'`, `value="'+m.id+'`, `value="'+mm.id+'`,
    `onclick="viewPhoto(\\''+e.id+`, `onclick="askDeleteMember(\\''+m.id+`,
  ]) {
    assert.equal(app.includes(bad), false, `unescaped interpolation still present: ${bad}`);
  }
  assert.ok(app.includes('safeDataUrl(r.fileData, true)'), 'reports must go through safeDataUrl');
  // Round 3: plain import sanitizes the parsed file; encrypted import
  // sanitizes the decrypted text — the H4 sanitizer runs on both paths.
  assert.ok(app.includes('sanitizeBackup(parsed)'), 'plain import must use the sanitizer');
  assert.ok(app.includes('sanitizeBackup(JSON.parse(plainText))'), 'decrypted import must use the sanitizer');
  assert.ok(app.includes('accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"'),
    'report file picker must use the raster/PDF allowlist');
});

test('M3: CSP and referrer meta are present', () => {
  assert.ok(app.includes('http-equiv="Content-Security-Policy"'));
  for (const directive of ["object-src 'none'", "base-uri 'self'", 'img-src', 'data:',
    'connect-src', "script-src 'unsafe-inline'", "font-src 'self'",
    'frame-src data:']) {
    assert.ok(app.includes(directive), `CSP is missing ${directive}`);
  }
  assert.ok(app.includes('<meta name="referrer" content="no-referrer" />'));
});

test('M2: backup export warns the file is unencrypted, in English', () => {
  assert.ok(app.includes('this backup file is not encrypted'));
  assert.ok(app.includes('contains your family\'s health data and photos in plain text'));
  assert.ok(app.includes('Keep it private and do not share it'));
  assert.ok(app.includes('window.confirm(t("backupWarn")'), 'export must confirm after the warning');
});

test('M1: upload actions allowlist types and cap size (source and bundle)', () => {
  for (const file of [['source', 'server', 'src', 'actions.ts'], ['server', 'actions.js']]) {
    const src = read(...file);
    assert.ok(src.includes('PHOTO_MIME_TYPES'), `${file} missing photo allowlist`);
    assert.ok(src.includes('"image/jpeg"') && src.includes('"image/png"') &&
      src.includes('"image/webp"') && src.includes('"image/gif"'), `${file} allowlist incomplete`);
    assert.equal(src.includes('image/svg'), false, `${file} must not accept SVG`);
    assert.equal(src.includes('startsWith("image/")'), false, `${file} still trusts any image/* type`);
    assert.ok(src.includes('MAX_UPLOAD_BYTES = 10 * 1024 * 1024'), `${file} missing 10 MB cap`);
    assert.ok(src.includes('decodeUpload'), `${file} missing decode/size/magic check`);
  }
});

test('M1: localhost servers cap bodies, sandbox blobs, hide internal errors', () => {
  for (const file of ['server.mjs', 'server-node.mjs']) {
    const src = read(file);
    assert.ok(src.includes('MAX_BODY_BYTES = 15 * 1024 * 1024'), `${file} missing body cap`);
    assert.ok(src.includes('"x-content-type-options": "nosniff"'), `${file} missing nosniff`);
    assert.ok(src.includes('"content-security-policy": "sandbox"'), `${file} missing blob CSP sandbox`);
    assert.ok(src.includes('BLOB_CONTENT_TYPES'), `${file} missing blob type allowlist`);
    assert.equal(src.includes('err?.message ||'), false, `${file} still leaks err.message`);
    assert.equal(src.includes('Unknown action: ${'), false, `${file} still reflects the action name`);
    // H1 protections must stay in place underneath.
    assert.ok(src.includes('127.0.0.1'), `${file} lost the localhost bind`);
    assert.ok(src.includes('localRequestError'), `${file} lost the Host/Origin check`);
  }
});

test('M5: Dependabot, SECURITY.md and .gitignore are in place', () => {
  assert.ok(existsSync(join(root, '.github', 'dependabot.yml')));
  const dependabot = read('.github', 'dependabot.yml');
  assert.ok(dependabot.includes('package-ecosystem: "npm"'));
  // Round 3: /source is excluded on purpose — its @hatch/space-sdk
  // file:/opt/... dependency cannot resolve on Dependabot runners.
  assert.ok(!dependabot.includes('directory: "/source"'));
  assert.ok(dependabot.includes('@hatch/space-sdk'));
  assert.ok(dependabot.includes('package-ecosystem: "github-actions"'));
  const security = read('SECURITY.md');
  assert.ok(security.includes('TechXventures@outlook.com'));
  const gitignore = read('.gitignore');
  assert.ok(gitignore.includes('data/') && gitignore.includes('.env'));
});
