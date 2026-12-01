import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  brandColors,
  brandCombinations,
  brandLogoInks,
  brandLogoRules,
} from '../src/brand/brand-palette.js';
import { brand } from '../src/tokens/primitives/colors/brand.js';

const THEME = fileURLToPath(new URL('..', import.meta.url));
const REPO = join(THEME, '../..');
const globals = readFileSync(join(THEME, 'dist/globals.css'), 'utf8').toUpperCase();
const byId = new Map(brandColors.map((color) => [color.id, color]));

const BRAND_BOOK = {
  'grey-50': '#F4F0F2',
  'grey-100': '#CBC7C8',
  'grey-500': '#6F6F6F',
  'grey-950': '#121212',
  'black-soft': '#0A0A0C',
  'orange-500': '#F3652B',
  'orange-700': '#CB4D17',
  'purple-300': '#B8B5FF',
  'purple-900': '#2E2A3E',
};

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('the brand palette holds the Brand Book colours, each once', () => {
  assert.deepEqual(
    Object.fromEntries(brandColors.map((color) => [color.id, color.hex])),
    BRAND_BOOK,
  );
  assert.equal(byId.size, brandColors.length);
});

test('each colour carries matching RGB, a CMYK and a Pantone reference', () => {
  for (const color of brandColors) {
    const rgb = [1, 3, 5].map((i) => parseInt(color.hex.slice(i, i + 2), 16));
    assert.deepEqual(color.rgb, rgb, `${color.id} RGB does not match its hex`);
    assert.equal(color.cmyk.length, 4, `${color.id} CMYK`);
    assert.ok(color.cmyk.every((v) => v >= 0 && v <= 100), `${color.id} CMYK range`);
    assert.match(color.pantone, /^Pantone /, `${color.id} Pantone`);
    assert.match(color.role, /^[A-Z].*\.$/, `${color.id} role is not a sentence`);
  }
});

test('only the logo orange maps to a product token, and it is the product primary', () => {
  const mapped = brandColors.filter((color) => color.productToken);
  assert.deepEqual(
    mapped.map((color) => [color.id, color.productToken]),
    [['orange-500', '--primary']],
  );
  assert.equal(byId.get('orange-500').hex, brand.primary[500]);
});

test('no brand-only colour is a product theme value', () => {
  const brandOnly = [
    ...brandColors.filter((color) => !color.productToken).map((color) => color.hex),
    ...brandLogoInks.filter((ink) => ink.id !== 'orange').map((ink) => ink.hex),
  ];
  for (const hex of brandOnly) {
    assert.ok(!globals.includes(hex.toUpperCase()), `${hex} is in dist/globals.css`);
  }
});

test('every text pairing of a combination meets WCAG 2.1 AA for its size', () => {
  for (const combination of brandCombinations) {
    const background = byId.get(combination.background);
    assert.ok(background, `unknown background ${combination.background}`);
    for (const id of combination.marks) assert.ok(byId.has(id), `unknown mark ${id}`);
    for (const pair of combination.text) {
      const color = byId.get(pair.color);
      assert.ok(color, `unknown text colour ${pair.color}`);
      const ratio = contrast(background.hex, color.hex);
      const target = pair.size === 'body' ? 4.5 : 3;
      assert.ok(
        ratio >= target,
        `${pair.color} on ${combination.background} is ${ratio.toFixed(2)}:1, below ${target}:1`,
      );
    }
    assert.ok(
      combination.text.every((pair) => pair.color !== 'orange-500'),
      `orange is text on ${combination.background}: the logo orange is a mark or a fill`,
    );
  }
});

test('the logo inks are the orange, dark and light of the Brand Book', () => {
  assert.deepEqual(
    brandLogoInks.map((ink) => [ink.id, ink.hex]),
    [
      ['orange', '#F3652B'],
      ['dark', '#1E1E1E'],
      ['light', '#F2F2F2'],
    ],
  );
  assert.equal(contrast('#1E1E1E', brand.primary[500]) >= 3, true, 'dark ink on orange');
  assert.deepEqual(brandLogoRules, {
    clearSpace: { unit: 'reduced-mark-height', ratio: 0.5 },
    minimumSize: { screenWidthPx: 45, printWidthMm: 12 },
  });
});

const sourceFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && /\.(vue|ts|js|mjs)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));

test('no component, block or example imports the brand palette', () => {
  const roots = ['packages/ui/src', 'packages/ui/blocks', 'packages/ui/examples'].map((dir) =>
    join(REPO, dir),
  );
  const offenders = roots
    .flatMap(sourceFiles)
    .filter((file) => readFileSync(file, 'utf8').includes('@aziontech/theme/brand-palette'));
  assert.deepEqual(offenders, []);
});
