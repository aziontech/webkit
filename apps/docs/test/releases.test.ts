import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { buildReleases, frontMatter, releaseFiles } from '../plugins/releases.ts'
import { AREA_MENUS, AREA_ROUTES, PLANNED_PAGES, RELEASES_PATH } from '../src/lib/areas.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('Product UI › Releases is a real page in its menu place, no longer Coming soon', () => {
  assert.ok(!PLANNED_PAGES.some((page) => page.path === RELEASES_PATH))
  assert.ok(AREA_ROUTES.includes(RELEASES_PATH))
  const menu = AREA_MENUS['product-ui']
  assert.equal(menu.indexOf(RELEASES_PATH), menu.indexOf('/product-ui/demos') + 1)
  assert.match(
    read('src/router.ts'),
    /path: RELEASES_PATH,\s+name: 'releases',\s+component: \(\) => import\('\.\/pages\/releases-page\.vue'\)/
  )
  const page = read('src/pages/releases-page.vue')
  assert.match(page, /from 'virtual:docs-releases'/)
  assert.match(page, /<MarkdownParts/)
  assert.match(page, /t\.releasesEmptyTitle/)
  assert.match(page, /github\.com\/aziontech\/webkit\/blob\/main\/CHANGELOG\.md/)
  assert.doesNotMatch(page, /PlannedNotice/)
})

test('the release files render newest version first, with their date and scoped anchors', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'docs-releases-'))
  try {
    assert.deepEqual(releaseFiles(join(dir, 'missing')), [])
    assert.deepEqual(await buildReleases(dir), [])
    for (const [version, date] of [
      ['6.0.0', '2026-12-20'],
      ['6.10.0', '2027-03-01'],
      ['6.2.1', '2027-01-10']
    ])
      writeFileSync(
        join(dir, `${version}.md`),
        `---\nversion: ${version}\ndate: ${date}\n---\n\n### New\n\n- **Button**: a ghost look.\n`
      )
    writeFileSync(join(dir, 'README.md'), '# not a release\n')
    assert.deepEqual(
      releaseFiles(dir).map((file) => file.split('/').at(-1)),
      ['6.10.0.md', '6.2.1.md', '6.0.0.md']
    )
    const releases = await buildReleases(dir)
    assert.deepEqual(
      releases.map(({ version, date }) => ({ version, date })),
      [
        { version: '6.10.0', date: '2027-03-01' },
        { version: '6.2.1', date: '2027-01-10' },
        { version: '6.0.0', date: '2026-12-20' }
      ]
    )
    const html = releases[0]?.parts.map((part) => ('html' in part ? part.html : '')).join('')
    assert.match(html ?? '', /id="v6-10-0-new"/)
    assert.match(html ?? '', /<strong>Button<\/strong>/)
    assert.doesNotMatch(html ?? '', /version: 6/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
  assert.deepEqual(frontMatter('---\nversion: 6.0.0\ndate: 2026-12-20\n---\n\nx'), {
    version: '6.0.0',
    date: '2026-12-20'
  })
})
