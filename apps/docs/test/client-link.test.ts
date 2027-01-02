import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { isClientRoute } from '../src/lib/client-link.ts'

test('a docs route is pushed through the router', () => {
  for (const href of [
    '/',
    '/ai',
    '/components/button',
    '/blocks/view/view-table',
    '/foundations/devices#breakpoints',
    '/patterns?from=home'
  ]) {
    assert.equal(isClientRoute(href), true, href)
  }
})

test('a file the build writes is loaded by the browser, never routed', () => {
  for (const href of [
    '/llms.txt',
    '/llms-full.txt',
    '/components/button.md',
    '/blocks/view/view-table.md',
    '/brand/color.md',
    '/docs/ai.md',
    '/catalog.json',
    '/sitemap.xml',
    '/media/hero.webp',
    '/logos/azion.svg'
  ]) {
    assert.equal(isClientRoute(href), false, href)
  }
})

test('the demos app is its own single-page app, so a link into it loads the page', () => {
  for (const href of [
    '/demos',
    '/demos/',
    '/demos/console',
    '/demos/console/create#import',
    '/demos/site?x=1'
  ]) {
    assert.equal(isClientRoute(href), false, href)
  }
  assert.equal(isClientRoute('/demosaurus'), true)
})

test('an external or empty link is never routed', () => {
  for (const href of [
    null,
    '',
    'https://example.com',
    '//example.com/a',
    '#top',
    'mailto:m@example.com'
  ]) {
    assert.equal(isClientRoute(href), false, String(href))
  }
})

test('every root file the For AI page links opens as a file', () => {
  const ai = readFileSync(new URL('../../../packages/ui/docs/AI.md', import.meta.url), 'utf8')
  const files = [...ai.matchAll(/\]\((?:https:\/\/design\.azion\.run)?(\/[^)\s]+)\)/g)]
    .map((match) => match[1] ?? '')
    .filter((href) => /\.[a-z0-9]+$/i.test(href.split(/[?#]/, 1)[0] ?? ''))
  assert.ok(files.includes('/llms.txt'))
  for (const href of files) assert.equal(isClientRoute(href), false, href)
})

test('the app click handler uses the shared filter', () => {
  const app = readFileSync(new URL('../src/app.vue', import.meta.url), 'utf8')
  assert.match(app, /if \(!isClientRoute\(href\)\) return/)
})
