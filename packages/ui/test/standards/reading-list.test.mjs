import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { checkBody } from '../../scripts/check-reading-list.mjs'
import {
  consumerSkills,
  entryPath,
  kindOf,
  kindReport,
  kindsOf,
  loadReadingList,
  notRead,
  pieceKinds,
  READING_PAGE,
  readingListProblems,
  readingPage,
  readLine,
  REVIEW_RECORD_BLOCKS_FROM,
  reviewProblems,
  reviewRecordBlocks
} from '../../scripts/lib/reading-list.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const SCRIPT = join(ROOT, 'packages/ui/scripts/check-reading-list.mjs')
const read = (path) => readFileSync(join(ROOT, path), 'utf8')
const list = loadReadingList(ROOT)
const facts = {
  kinds: pieceKinds(ROOT),
  skills: consumerSkills(ROOT),
  exists: (path) => existsSync(join(ROOT, path))
}
const problems = (change = () => {}, over = {}) => {
  const copy = structuredClone(list)
  change(copy)
  return readingListProblems(copy, { ...facts, ...over }).join('\n')
}

test('the table holds for every category, every block group and every skill', () => {
  assert.equal(problems(), '')
  assert.ok(facts.kinds.includes('component/chart'))
  assert.ok(facts.kinds.includes('block/view'))
})

test('a new component category or block group without a row fails', () => {
  const kinds = [...facts.kinds, 'component/voice', 'block/billing']
  assert.match(
    problems(undefined, { kinds }),
    /component\/voice: no row[\s\S]*block\/billing: no row/
  )
  assert.match(
    problems((copy) => delete copy.kinds.demo),
    /demo: no row/
  )
  assert.match(
    problems((copy) => (copy.kinds['block/old'] = copy.kinds.demo)),
    /block\/old: no such kind/
  )
})

test('a row that names a missing or removed skill fails', () => {
  assert.match(
    problems((copy) => (copy.kinds.demo.read[1] = 'azion-ui-gone')),
    /demo: skills\/azion-ui-gone\/SKILL\.md does not exist/
  )
  const gone = 'skills/azion-ui-data-viz/SKILL.md'
  const exists = (path) => path !== gone && facts.exists(path)
  assert.match(problems(undefined, { exists }), /component\/chart: skills\/azion-ui-data-viz/)
})

test('a visual skill that no kind reads fails, unless it says why', () => {
  const skills = [...facts.skills, 'azion-ui-maps']
  assert.match(problems(undefined, { skills }), /azion-ui-maps: no kind of piece reads it/)
  assert.equal(
    problems((copy) => (copy.notVisual['azion-ui-maps'] = 'why'), { skills }),
    ''
  )
})

test('a row holds 3 to 6 entries and questions that exist', () => {
  assert.match(
    problems((copy) => (copy.kinds.demo.read = copy.kinds.demo.read.slice(0, 2))),
    /demo: reads 2 entries/
  )
  assert.match(
    problems((copy) => (copy.kinds.demo.read = facts.skills.slice(0, 7))),
    /demo: reads 7 entries/
  )
  assert.match(
    problems((copy) => copy.kinds.demo.questions.push('nope')),
    /question "nope" is not under/
  )
})

test('the page is written from the table and hides no skill', () => {
  const page = read(READING_PAGE)
  assert.equal(page, readingPage(list))
  for (const skill of facts.skills)
    assert.ok(page.includes(`\`${skill.replace(/^azion-ui-/, '')}\``), skill)
  for (const kind of facts.kinds) {
    const report = kindReport(kind, list)
    for (const skill of notRead(kind, list)) assert.ok(report.includes(`- ${skill}: when `), skill)
    for (const entry of list.kinds[kind].read) assert.ok(report.includes(entryPath(entry)), entry)
  }
})

test('a changed file maps to its kind; tests, derived files and tooling map to none', () => {
  assert.deepEqual(
    kindsOf([
      'packages/ui/src/components/chart/chart/parts/chart-line.vue',
      'packages/ui/src/components/chart/chart/chart.test.ts',
      'packages/ui/blocks/view/view-table/view-table.vue',
      'packages/ui/examples/button/default.vue',
      'apps/demos/src/pages/home.vue',
      'apps/docs/content/foundations/overview.md'
    ]),
    ['block/view', 'component/chart', 'demo', 'docs-page', 'example']
  )
  for (const path of [
    'apps/demos/src/blocks/view/view-table/view-table.vue',
    'apps/docs/content/releases/6.0.0.md',
    'packages/ui/scripts/run-gates.mjs'
  ])
    assert.equal(kindOf(path), null, path)
})

test('the pull request names every skill of the row, outside a comment', () => {
  const kinds = ['component/chart']
  const line = readLine('component/chart', list)
  assert.deepEqual(reviewProblems(`## Review\n\n- ${line}, and more`, kinds, list), [])
  assert.match(reviewProblems('', kinds, list).join(), /no line "Read for component\/chart/)
  assert.match(reviewProblems(`<!-- ${line} -->`, kinds, list).join(), /no line/)
  assert.match(
    reviewProblems('Read for component/chart: azion-ui-verify', kinds, list).join(),
    /does not name .*azion-ui-data-viz/
  )
  assert.deepEqual(reviewProblems('', [], list), [])
})

test('a pull request without its lines passes with a warning until the date, and fails from it', () => {
  assert.equal(REVIEW_RECORD_BLOCKS_FROM, '2027-01-29')
  const before = new Date('2027-01-28T23:59:59Z')
  const after = new Date('2027-01-29T00:00:00Z')
  assert.equal(reviewRecordBlocks(before), false)
  assert.equal(reviewRecordBlocks(after), true)
  const paths = ['packages/ui/src/components/chart/chart/chart.vue']
  const body = readLine('component/chart', list)
  assert.equal(checkBody({ body: '', paths, today: before }), 0)
  assert.equal(checkBody({ body: '', paths, today: after }), 1)
  assert.equal(checkBody({ body, paths, today: after }), 0)
  assert.equal(checkBody({ body: '', paths: ['README.md'], today: after }), 0)
  const step = read('.github/workflows/governance.yml')
    .split('- name: ')
    .find((text) => text.includes('check:review-record'))
  assert.doesNotMatch(step, /continue-on-error/)
  assert.match(read('contributing/rules/review-reading.md'), new RegExp(REVIEW_RECORD_BLOCKS_FROM))
})

test('the command prints what to read for a kind, and the line for the pull request', () => {
  const run = (...args) => execFileSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' })
  const report = run('--kind', 'component/chart')
  assert.match(report, /skills\/azion-ui-data-viz\/SKILL\.md/)
  assert.match(report, /Not read for this kind/)
  assert.equal(
    run('--pr', '--kind', 'component/chart').trim(),
    `- ${readLine('component/chart', list)}`
  )
})

test('the review, both flows, the guide and the pull request template use the table', () => {
  for (const path of [
    'contributing/skills/ui-craft/SKILL.md',
    'contributing/commands/component-new.md',
    'contributing/commands/block-new.md',
    'contributing/docs/BUILD_GUIDE.md',
    '.github/pull_request_template.md'
  ])
    assert.match(read(path), /@aziontech\/ui check:reading-list/, path)
})
