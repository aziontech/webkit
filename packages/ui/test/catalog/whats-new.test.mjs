import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import {
  buildWhatsNew,
  WHATS_NEW_LINE,
  whatsNewPage,
  whatsNewPages
} from '../../scripts/lib/whats-new.mjs'
import { whatsNew } from '../../src/catalog/index.js'

const item = (type, names) => ({ type, names, text: 'x', who: 'Every app.', todo: 'Nothing.' })
const history = {
  page: 'https://design.azion.run/releases',
  releases: [
    { version: 'next', date: null, items: [item('fixed', ['Table'])] },
    {
      version: '6.1.0',
      date: '2027-02-01',
      items: [item('new', ['IconButton']), item('new', ['Tabs'])]
    },
    {
      version: '6.0.0',
      date: '2027-01-01',
      items: [{ ...item('breaking', ['Tabs']), text: 'As `Chart` does.' }]
    }
  ]
}
const catalog = (value) => ({ available: true, version: '6.1.0', whatsNew: () => value })
const versions = (args) => whatsNew(catalog(history), args).releases.map(({ version }) => version)

test('list_releases lists every version, or only what is newer or names one component', () => {
  const all = whatsNew(catalog(history))
  assert.equal(all.count, 4)
  assert.equal(all.installed, '6.1.0')
  assert.deepEqual(
    all.releases.map(({ released }) => released),
    [false, true, true]
  )
  assert.deepEqual(versions({ since: '6.0.0' }), ['next', '6.1.0'])
  assert.deepEqual(versions({ since: 'v6.1' }), ['next'])
  assert.deepEqual(versions({ since: '5.14.0' }), ['next', '6.1.0', '6.0.0'])
  assert.deepEqual(versions({ name: 'tabs' }), ['6.1.0', '6.0.0'])
  assert.deepEqual(versions({ name: 'icon-button' }), ['6.1.0'])
  assert.deepEqual(versions({ name: 'chart' }), ['6.0.0'])
})

test('list_releases answers plainly when nothing matches or there are no notes', () => {
  assert.match(whatsNew(catalog(history), { name: 'nope' }).hint, /No release note matches/)
  assert.match(whatsNew(catalog(history), { since: 'soon' }).reason, /not a version/)
  assert.match(whatsNew(catalog(null)).reason, /ships no release notes/)
  assert.equal(whatsNew({ available: false }).ok, false)
})

test('the catalog part and the Markdown page come from the same pages and notes', () => {
  const root = mkdtempSync(join(tmpdir(), 'whats-new-'))
  try {
    assert.match(whatsNewPage(root), /No version has notes yet/)
    mkdirSync(join(root, 'apps/docs/content/releases'), { recursive: true })
    mkdirSync(join(root, 'release-notes'))
    writeFileSync(
      join(root, 'apps/docs/content/releases/6.0.0.md'),
      '---\nversion: 6.0.0\n---\n\nLead.\n\n### New\n\n- **Chart**: here. **Who:** All. **What to do:** Nothing.\n'
    )
    writeFileSync(
      join(root, 'release-notes/a.md'),
      '---\ntype: fixed\npackage: ui\nnames: Table\nfor: Lists.\ndo: Nothing.\n---\n\nSorts again.\n'
    )
    const [release, ...rest] = buildWhatsNew(root).releases
    assert.deepEqual(rest, [])
    assert.equal(release.version, '6.0.0')
    assert.deepEqual(
      release.items.map(({ type, names }) => [type, ...names]),
      [
        ['new', 'Chart'],
        ['fixed', 'Table']
      ]
    )
    const page = whatsNewPage(root)
    assert.match(page, /## 6\.0\.0\n\nNot released yet\.\n\nLead\./)
    assert.match(page, /\*\*Table\*\*: Sorts again\./)
    assert.deepEqual(whatsNewPages(root), { 'releases.md': page })
    const split = whatsNewPages(root, 100)
    assert.deepEqual(Object.keys(split), [
      'releases.md',
      'releases/6.0.0-new.md',
      'releases/6.0.0-fixed.md'
    ])
    assert.match(split['releases.md'], /Lead\.\n\n- \[New\]\(releases\/6\.0\.0-new\.md\): 1 notes/)
    assert.match(split['releases/6.0.0-fixed.md'], /\*\*Table\*\*: Sorts again\./)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
  assert.match(WHATS_NEW_LINE, /\(releases\.md\)/)
})
