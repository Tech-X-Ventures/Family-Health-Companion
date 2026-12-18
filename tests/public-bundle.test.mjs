// Family Health Companion public/ React bundle regression tests.
// Run: node --test tests/public-bundle.test.mjs
// The public/ bundle is a hand-patched copy of the artifact build (the SDK
// build guard only allows rebuilding via artifact.edit), so these tests
// pin the security fixes that must survive in the shipped bundle:
// no Google Fonts, self-hosted Mukta/Tiro fonts, and a report file
// picker that cannot offer SVG (image/* would include image/svg+xml).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (...parts) => readFileSync(join(root, ...parts), 'utf8');

const indexHtml = read('public', 'index.html');
const cssName = indexHtml.match(/assets\/(index-[^"]+\.css)/)?.[1];
const jsName = indexHtml.match(/assets\/(index-[^"]+\.js)/)?.[1];
assert.ok(cssName && jsName, 'public/index.html must reference the built css/js assets');
const css = read('public', 'assets', cssName);
const js = read('public', 'assets', jsName);

const ACCEPT = 'application/pdf,image/jpeg,image/png,image/webp,image/gif';

test('bundle has zero Google Fonts references', () => {
  for (const [name, text] of [['index.html', indexHtml], [cssName, css], [jsName, js]]) {
    assert.ok(!text.includes('fonts.googleapis.com'), `${name} still loads Google Fonts CSS`);
    assert.ok(!text.includes('fonts.gstatic.com'), `${name} still loads Google font files`);
  }
});

test('report file picker uses the raster/PDF allowlist, never image/* or SVG', () => {
  // Source and bundle must agree exactly.
  assert.ok(read('source', 'client', 'src', 'Reports.tsx').includes(`accept="${ACCEPT}"`),
    'source Reports.tsx accept list changed');
  assert.ok(js.includes(`accept:"${ACCEPT}"`), 'bundle accept list does not match source');
  assert.ok(!js.includes('image/*'), 'bundle still accepts image/* (includes SVG)');
  const accepts = [...js.matchAll(/accept:"([^"]*)"/g)].map((m) => m[1]);
  for (const a of accepts) assert.ok(!a.includes('svg'), `accept offers SVG: ${a}`);
});

test('bundle fonts are self-hosted files that exist and are real woff2', () => {
  const urls = [...css.matchAll(/url\("([^"]+\.woff2)"\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 15, `expected 15 @font-face files, got ${urls.length}`);
  for (const url of urls) {
    assert.ok(!/^https?:\/\//.test(url), `font is not self-hosted: ${url}`);
    const path = resolve(root, 'public', 'assets', url);
    assert.ok(existsSync(path), `missing font file for ${url}`);
    assert.equal(readFileSync(path).subarray(0, 4).toString('latin1'), 'wOF2',
      `${url} is not a woff2 file`);
  }
  assert.ok(css.includes('font-family:"Mukta"'));
  assert.ok(css.includes('font-family:"Tiro Devanagari Hindi"'));
  assert.ok(!css.includes('Noto'), 'old Noto font names still in bundle CSS');
});

test('source theme.css matches the bundle (future rebuild keeps the fix)', () => {
  const theme = read('source', 'client', 'src', 'theme.css');
  assert.ok(!theme.includes('fonts.googleapis.com'), 'source still imports Google Fonts');
  assert.ok(!theme.includes('fonts.gstatic.com'), 'source still references Google font files');
  assert.ok(theme.includes('--font-sans: "Mukta"'));
  assert.ok(theme.includes('--font-serif: "Tiro Devanagari Hindi"'));
  const urls = [...theme.matchAll(/url\("\.\/fonts\/([^"]+\.woff2)"\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 15, `expected 15 source @font-face files, got ${urls.length}`);
  for (const name of urls) {
    const path = join(root, 'source', 'client', 'src', 'fonts', name);
    assert.ok(existsSync(path), `missing source font file ${name}`);
    assert.equal(readFileSync(path).subarray(0, 4).toString('latin1'), 'wOF2',
      `${name} is not a woff2 file`);
  }
});
