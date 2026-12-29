import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  changelogWithNotes,
  draftPages,
  isNoteFile,
  mergeNotes,
  noteProblems,
  pageBody,
  pageItems,
  parseNote,
  readNotes,
  releaseHistory,
  RELEASES_DIR
} from '../../../../scripts/lib/release-note-files.mjs'
import {
  collectChanges,
  readNotesAt,
  releaseFromNotes
} from '../../../../scripts/release-notes.mjs'
import {
  noNoteReason,
  releaseKind,
  releaseNoteProblem,
  shippedPaths
} from '../../scripts/lib/release-note-rule.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const source = (over = {}) => {
  const fields = {
    type: 'new',
    package: 'ui',
    names: 'Button, IconButton',
    for: 'Apps with a toolbar.',
    do: 'Nothing.',
    ...over
  }
  return `---\n${Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n')}\n---\n\nA ghost look.\n`
}
const note = (over, file = 'release-notes/a.md') => parseNote(source(over), file)

const inTemp = (run) => {
  const root = mkdtempSync(join(tmpdir(), 'release-note-files-'))
  try {
    mkdirSync(join(root, 'release-notes'))
    mkdirSync(join(root, RELEASES_DIR), { recursive: true })
    return run(root)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

test('a note says its type, its names, who it affects and what to do', () => {
  assert.deepEqual(noteProblems(note()), [])
  assert.deepEqual(noteProblems(note({ package: 'theme, icons, ui-mcp, brand, templates' })), [])
  const bad = (over) => noteProblems(note(over)).join('\n')
  assert.match(bad({ type: 'feature' }), /not one of breaking, new, improved, fixed/)
  assert.match(bad({ package: 'docs' }), /not one of ui, theme/)
  assert.match(bad({ for: '' }), /who the change affects/)
  assert.match(bad({ do: '' }), /what to do/)
  assert.match(bad({ type: 'breaking' }), /what to change in the app/)
  assert.match(bad({ who: 'x' }), /is not a field/)
  assert.match(bad({ for: 'Apps of ENG-123.' }), /issue or decision code/)
  assert.match(bad({ do: 'See contributing/rules.' }), /path of this repository/)
  assert.match(noteProblems(parseNote('no front matter', 'x')).join('\n'), /no "type:" line/)
})

test('every note in release-notes/ is well formed, and one page at most is written ahead', () => {
  assert.deepEqual(readNotes(ROOT).flatMap(noteProblems), [])
  assert.ok(draftPages(ROOT).length <= 1)
  assert.equal(isNoteFile('release-notes/README.md'), false)
  assert.equal(isNoteFile('release-notes/button-ghost.md'), true)
})

test('notes join the headings of a page, in the order breaking, new, improved, fixed', () => {
  const page = 'Lead.\n\n### New\n\n- **Old**: here.\n\n### Fixed\n\n- **Other**: fixed.'
  const body = mergeNotes(page, [
    note(),
    note({ type: 'breaking', names: 'Tabs', do: 'Rename it.' }),
    note({ type: 'improved', names: 'Table' })
  ])
  assert.deepEqual(body.match(/^### .+$/gm), [
    '### Breaking',
    '### New',
    '### Improved',
    '### Fixed'
  ])
  assert.ok(body.startsWith('Lead.'))
  assert.match(
    body,
    /- \*\*Old\*\*: here\.\n- \*\*Button\*\*, \*\*IconButton\*\*: A ghost look\. \*\*Who:\*\* Apps with a toolbar\. \*\*What to do:\*\* Nothing\.\n\n### Improved/
  )
  assert.deepEqual(pageItems(body)[2], {
    type: 'new',
    names: ['Button', 'IconButton'],
    text: 'A ghost look.',
    who: 'Apps with a toolbar.',
    todo: 'Nothing.'
  })
})

test('a page written ahead takes the pending notes; with none, they stand under "next"', () =>
  inTemp((root) => {
    writeFileSync(join(root, 'release-notes/a.md'), source())
    writeFileSync(join(root, 'release-notes/README.md'), '# how to\n')
    writeFileSync(join(root, RELEASES_DIR, '6.0.0.md'), '---\nversion: 6.0.0\n---\n\nLead.\n')
    writeFileSync(join(root, RELEASES_DIR, '5.9.0.md'), '---\ndate: 2026-01-01\n---\n\nOld.\n')
    const [ahead, ...rest] = releaseHistory(root)
    assert.deepEqual(rest, [])
    assert.equal(ahead.version, '6.0.0')
    assert.equal(ahead.date, null)
    assert.match(ahead.body, /Lead\.[\s\S]+\*\*Button\*\*/)
    writeFileSync(join(root, RELEASES_DIR, '6.0.0.md'), '---\ndate: 2027-01-01\n---\n\nLead.\n')
    assert.deepEqual(
      releaseHistory(root).map(({ version, date }) => [version, date]),
      [
        ['next', null],
        ['6.0.0', '2027-01-01']
      ]
    )
  }))

test('a release moves its notes to the page and the changelog, and deletes their files', () =>
  inTemp((root) => {
    const file = join(root, 'release-notes/a.md')
    writeFileSync(file, source())
    writeFileSync(join(root, 'release-notes/later.md'), source())
    writeFileSync(join(root, RELEASES_DIR, '6.0.0.md'), '---\nversion: 6.0.0\n---\n\nLead.\n')
    writeFileSync(
      join(root, 'CHANGELOG.md'),
      '# Changelog\n\n## [6.0.0](x) (2027-01-02)\n\n\n### Features\n\n* **ui:** a\n\n## [5.13.0](y)\n\nOld.\n'
    )
    const run = (args) =>
      args[0] === 'ls-tree' ? 'release-notes/README.md\nrelease-notes/a.md\n' : source()
    const release = () =>
      releaseFromNotes(
        {
          version: '6.0.0',
          date: '2027-01-02',
          notes: readNotesAt('v6.0.0', run),
          tagged: '---\nversion: 6.0.0\n---\n\nLead.\n'
        },
        root
      )
    assert.deepEqual(release(), {
      written: [`${RELEASES_DIR}/6.0.0.md`, 'CHANGELOG.md'],
      removed: ['release-notes/a.md']
    })
    const page = readFileSync(join(root, RELEASES_DIR, '6.0.0.md'), 'utf8')
    assert.match(page, /^---\nversion: 6\.0\.0\ndate: 2027-01-02\n---\n\nLead\./)
    assert.match(page, /\*\*Button\*\*/)
    assert.equal(existsSync(file), false)
    assert.equal(existsSync(join(root, 'release-notes/later.md')), true)
    const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8')
    assert.match(
      changelog,
      /## \[6\.0\.0\]\(x\) \(2027-01-02\)\n\n### What changed for you\n\nLead\.\n\n#### New\n[\s\S]+### Features\n\n\* \*\*ui:\*\* a\n\n## \[5\.13\.0\]/
    )
    release()
    assert.equal(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), changelog)
    assert.equal(readFileSync(join(root, RELEASES_DIR, '6.0.0.md'), 'utf8'), page)
  }))

test('a release with no note and no page written ahead is left to the pull requests', () =>
  inTemp((root) => {
    assert.equal(releaseFromNotes({ version: '6.1.0', date: '2027-02-01', notes: [] }, root), null)
    assert.equal(changelogWithNotes('# Changelog\n', '6.1.0', 'x'), '# Changelog\n')
  }))

test('a pull request that says it needs no note stays out of the generated notes', async () => {
  const commit = {
    subject: 'fix(ui): a (#1)',
    body: 'Release-note: none, never released',
    files: ['packages/ui/src/components/action/button/button.vue']
  }
  const sources = { catalog: {}, patterns: {}, flows: {} }
  assert.deepEqual(await collectChanges([commit], sources), [])
  assert.equal((await collectChanges([{ ...commit, body: '' }], sources)).length, 1)
})

const change = (over = {}) => ({
  title: 'feat(ui): a ghost button',
  messages: [],
  body: '',
  paths: ['packages/ui/src/components/action/button/button.vue'],
  written: [],
  isDraftPage: () => true,
  ...over
})

test('a feat, a fix or a breaking change of a published package asks for a note', () => {
  assert.match(releaseNoteProblem(change()), /a feat of a published package/)
  assert.match(releaseNoteProblem(change({ title: 'fix(theme): x' })), /a fix/)
  assert.match(releaseNoteProblem(change({ title: 'chore(ui)!: x' })), /a breaking change/)
  assert.equal(releaseNoteProblem(change({ title: 'docs(ui): x' })), null)
  assert.equal(releaseNoteProblem(change({ written: ['release-notes/ghost.md'] })), null)
  assert.match(releaseNoteProblem(change({ written: ['release-notes/README.md'] })), /carries no/)
  const page = `${RELEASES_DIR}/6.0.0.md`
  assert.equal(releaseNoteProblem(change({ written: [page] })), null)
  assert.match(
    releaseNoteProblem(change({ written: [page], isDraftPage: () => false })),
    /carries no/
  )
})

test('with no pull request yet, the commits of the branch decide', () => {
  assert.equal(releaseKind('', ['docs(ui): a', 'fix(ui): b\n\nwhy']), 'fix')
  assert.equal(releaseKind('', ['feat(ui): a', 'fix(ui): b\n\nBREAKING CHANGE: c']), 'breaking')
  assert.equal(releaseKind('docs(ui): a', ['fix(ui): b']), null)
})

test('tests, tooling, manifests and derived files are not shipped changes', () => {
  assert.deepEqual(
    shippedPaths([
      'packages/ui/src/components/action/button/button.test.ts',
      'packages/ui/scripts/run-gates.mjs',
      'packages/ui/catalog.json',
      'packages/ui/llms/llms.txt',
      'packages/ui/package.json',
      'packages/ui-mcp/test/server.test.mjs',
      'apps/docs/src/pages/home-page.vue',
      'contributing/rules/naming.md'
    ]),
    []
  )
  const shipped = [
    'packages/ui/blocks/view/view-table/view-table.vue',
    'packages/theme/src/index.css',
    'packages/ui-mcp/src/server.js',
    'skills/azion-ui-form/SKILL.md'
  ]
  assert.deepEqual(shippedPaths(shipped), shipped)
})

test('"Release-note: none" needs a reason, and never covers a breaking change', () => {
  assert.equal(noNoteReason(['x\n\nRelease-note: none, only a comment']), 'only a comment')
  assert.equal(noNoteReason(['- Release-note: none (internal)']), 'internal')
  assert.equal(noNoteReason(['Release-note: none']), null)
  assert.equal(noNoteReason(['<!-- Release-note: none, an example -->']), null)
  const body = 'Release-note: none, never released'
  assert.equal(releaseNoteProblem(change({ body })), null)
  assert.equal(releaseNoteProblem(change({ messages: [body] })), null)
  assert.match(releaseNoteProblem(change({ title: 'feat(ui)!: x', body })), /always needs/)
})

test('the 6.0 page is made of notes that say who and what to do', () => {
  const page = readFileSync(join(ROOT, RELEASES_DIR, '6.0.0.md'), 'utf8')
  const items = pageItems(pageBody(page))
  assert.ok(items.length > 10)
  for (const item of items) assert.ok(item.names.length && item.who && item.todo, item.text)
})
