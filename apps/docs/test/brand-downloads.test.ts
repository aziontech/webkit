import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

import { logoFiles } from '../plugins/docs-plugin.ts'
import { AREA_MENUS, AREA_ROUTES, ENGLISH_ONLY_KEYS, PLANNED_PAGES } from '../src/lib/areas.ts'
import { logoDownload, logoLockups } from '../src/lib/logo-downloads.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

const served = logoFiles()

test('Downloads lists every logo file the site serves, read from the folder', () => {
  const folder = readdirSync(new URL('../content/brand/logo-files/', import.meta.url)).filter(
    (name) => /^azion-logo-[a-z-]+\.svg$/.test(name)
  )
  assert.ok(served.length > 0)
  assert.deepEqual(
    served.map((file) => file.name),
    folder.sort()
  )
  const listed = logoLockups(served).flatMap((group) => group.files)
  assert.deepEqual(
    listed.map((file) => file.name).sort(),
    served.map((file) => file.name),
    'a served file the page cannot place: name its lockup and ink in logo-downloads.ts'
  )
  for (const file of listed) {
    assert.equal(file.href, `/logos/${file.name}`)
    assert.equal(file.format, 'SVG')
    assert.match(file.size, /^\d+(\.\d)? (B|KB)$/)
  }
  assert.deepEqual(
    logoLockups(served).map((group) => group.label),
    ['Default', 'Reduced', 'Extended', 'Tagline']
  )
})

test('each logo is previewed on the ground its ink is made for', () => {
  const ground = (name: string) => logoDownload({ name, bytes: 1 })?.ground
  assert.equal(ground('azion-logo-default-dark.svg'), 'light')
  assert.equal(ground('azion-logo-default-light.svg'), 'dark')
  assert.equal(ground('azion-logo-extended-orange-on-dark.svg'), 'dark')
  assert.equal(ground('azion-logo-extended-orange-on-light.svg'), 'light')
  assert.equal(logoDownload({ name: 'azion-logo-default-purple.svg', bytes: 1 }), null)
  assert.equal(logoDownload({ name: 'azion-font.woff2', bytes: 1 }), null)
})

test('the build copies and the dev server serves the same files the page lists', () => {
  const plugin = read('plugins/docs-plugin.ts')
  assert.match(plugin, /prefix: '\/logos\/', dir: LOGO_FILES, only: LOGO_FILE/)
  assert.match(plugin, /const logos = logoFiles\(\)/)
  assert.match(plugin, /JSON\.stringify\(logoFiles\(\)\)/)
  const page = read('src/pages/brand-downloads-page.vue')
  assert.match(page, /import logos from 'virtual:docs-logos'/)
  assert.match(page, /logoLockups\(logos\)/)
  assert.match(page, /:download="file\.name"/)
  assert.doesNotMatch(page, /\.(woff2?|ttf|otf)\b/, 'brand fonts are not listed (licence)')
})

test('Downloads is a written Brand page, English only, built and in its menu', () => {
  assert.ok(AREA_ROUTES.includes('/brand/downloads'))
  assert.ok(AREA_MENUS.brand.includes('/brand/downloads'))
  assert.ok(!PLANNED_PAGES.some((page) => page.path === '/brand/downloads'))
  for (const key of ['brandDownloads', 'brandDownloadsLead', 'brandDownloadsAction'])
    assert.ok((ENGLISH_ONLY_KEYS as readonly string[]).includes(key), key)
  assert.match(read('src/router.ts'), /path: '\/brand\/downloads'/)
  assert.match(read('src/pages/brand-downloads-page.vue'), /pageMessages\(\(\) => true\)/)
  assert.match(read('src/pages/brand-downloads-page.vue'), /<EnglishOnly>/)
})
