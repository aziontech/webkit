import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { fontFamily } from '../src/tokens/primitives/typography/font-family.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const fontsEntry = join(ROOT, pkg.exports['./fonts.css'].default);
const fontsCss = readFileSync(fontsEntry, 'utf8');
const faces = fontsCss.match(/@font-face\s*{[^}]*}/g) ?? [];
const urlsOf = (face) => [...face.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)].map((m) => m[2]);
const familyOf = (face) => /font-family:\s*'?([^';]+)'?;/.exec(face)?.[1] ?? '';
const isMetricFallback = (face) =>
  familyOf(face).endsWith(' Fallback') && urlsOf(face).length === 0 && /src:\s*local\(/.test(face);
const webFaces = faces.filter((face) => !isMetricFallback(face));

const published = (rel) =>
  pkg.files.some((entry) => rel === entry.replace(/\/$/, '') || rel.startsWith(entry));

test('fonts.css declares faces', () => {
  assert.ok(faces.length > 0);
});

test('every @font-face src is a relative woff2 file that ships in the package', () => {
  for (const face of webFaces) {
    const urls = urlsOf(face);
    assert.ok(urls.length > 0, `a face without a url: ${face}`);
    for (const url of urls) {
      assert.doesNotMatch(url, /^(https?:)?\/\//, `fonts must ship in the package, not load from ${url}`);
      assert.match(url, /\.woff2$/, `${url}: woff2 only`);
      const file = resolve(dirname(fontsEntry), url);
      assert.ok(existsSync(file) && statSync(file).isFile(), `${url} does not resolve to a file`);
      const rel = file.slice(ROOT.length + 1);
      assert.ok(published(rel), `${rel} is not in package.json#files`);
      const magic = readFileSync(file).subarray(0, 4).toString('latin1');
      assert.equal(magic, 'wOF2', `${rel} is not a woff2 file`);
    }
  }
});

test('every shipped font folder carries its open font license', () => {
  const dir = join(ROOT, 'fonts');
  for (const family of readdirSync(dir)) {
    const license = join(dir, family, 'OFL.txt');
    assert.ok(existsSync(license), `fonts/${family} has no OFL.txt`);
    assert.match(readFileSync(license, 'utf8'), /SIL Open Font License, Version 1\.1/);
  }
});

test('every shipped font file is referenced by fonts.css', () => {
  const dir = join(ROOT, 'fonts');
  const referenced = new Set(faces.flatMap(urlsOf).map((url) => resolve(dirname(fontsEntry), url)));
  for (const family of readdirSync(dir)) {
    for (const file of readdirSync(join(dir, family)).filter((name) => name.endsWith('.woff2'))) {
      assert.ok(referenced.has(join(dir, family, file)), `fonts/${family}/${file} is never used`);
    }
  }
});

test('the first face of the sans and code stacks is declared', () => {
  for (const stack of [fontFamily.sans, fontFamily.code]) {
    const first = stack.split(',')[0].trim().replace(/^'|'$/g, '');
    const pattern = new RegExp(`font-family: '?${first}'?;`);
    assert.match(fontsCss, pattern, `${first} has no @font-face`);
  }
});

test('Rubik swaps in over a metric-matched local fallback, listed right after it', () => {
  const fallbacks = faces.filter((face) => familyOf(face) === 'Rubik Fallback');
  assert.ok(fallbacks.length > 0, 'no Rubik Fallback face');
  for (const fallback of fallbacks) {
    for (const descriptor of ['size-adjust', 'ascent-override', 'descent-override', 'line-gap-override']) {
      assert.match(fallback, new RegExp(`${descriptor}:\\s*[\\d.]+%;`), `Rubik Fallback has no ${descriptor}`);
    }
    assert.match(fallback, /unicode-range:/, 'Rubik Fallback must not claim the Arabic range of the next face');
  }
  const weightOf = (face) => /font-weight:\s*([^;]+);/.exec(face)?.[1].trim();
  assert.deepEqual(fallbacks.map(weightOf), ['400', '500', '600', '700 900'], 'one tuned fallback face per weight in use');
  const sizeAdjust = (face) => Number(/size-adjust:\s*([\d.]+)%/.exec(face)[1]);
  for (const fallback of fallbacks) {
    const over = (name) => Number(new RegExp(`${name}:\\s*([\\d.]+)%`).exec(fallback)[1]);
    assert.ok(Math.abs((over('ascent-override') * sizeAdjust(fallback)) / 100 - 93.5) < 0.05, 'ascent must land on Rubik 935/1000');
    assert.ok(Math.abs((over('descent-override') * sizeAdjust(fallback)) / 100 - 25) < 0.05, 'descent must land on Rubik 250/1000');
  }
  for (const bold of fallbacks.filter((face) => Number.parseInt(weightOf(face), 10) >= 600)) {
    assert.match(bold, /src:\s*local\('Arial Bold'\)/, 'a bold fallback starts from the real bold face');
    assert.match(bold, /local\('Arial'\)/, 'a bold fallback ends on the regular face, which the Safari engine matches by family');
  }
  const stack = fontFamily.sans.split(',').map((name) => name.trim().replace(/^'|'$/g, ''));
  assert.deepEqual(stack.slice(0, 2), ['Rubik', 'Rubik Fallback']);
});
