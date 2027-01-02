import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { COMPONENT_CATEGORIES } from '../../../../contributing/hooks/lib/component-categories.mjs'
import { REPO_ROOT } from './base-ref.mjs'
import { isDerived } from './derived-paths.mjs'

export const READING_LIST = 'contributing/skills/ui-craft/reading-list.json'
export const READING_PAGE = 'contributing/skills/ui-craft/reading-list.md'
export const REVIEW_RECORD_BLOCKS_FROM = '2027-01-29'
const READ_MIN = 3
const READ_MAX = 6
const OTHER_KINDS = ['example', 'demo', 'docs-page']
const TEST_FILE = /\.(?:test|spec)\.[jt]s$|\.figma\.ts$/

const folders = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()

export const loadReadingList = (root = REPO_ROOT) =>
  JSON.parse(readFileSync(join(root, READING_LIST), 'utf8'))

export function pieceKinds(root = REPO_ROOT) {
  const categories = new Set([
    ...COMPONENT_CATEGORIES,
    ...folders(join(root, 'packages/ui/src/components'))
  ])
  return [
    ...[...categories].sort().map((name) => `component/${name}`),
    ...folders(join(root, 'packages/ui/blocks')).map((name) => `block/${name}`),
    ...OTHER_KINDS
  ]
}

export const consumerSkills = (root = REPO_ROOT) =>
  folders(join(root, 'skills')).filter((name) => existsSync(join(root, 'skills', name, 'SKILL.md')))

export const entryPath = (entry) =>
  entry.endsWith('.md') ? `skills/${entry}` : `skills/${entry}/SKILL.md`
const skillOf = (entry) => entry.split('/')[0]

function rowProblems(kind, row, list, exists) {
  const problems = []
  const read = row?.read ?? []
  if (read.length < READ_MIN || read.length > READ_MAX)
    problems.push(`${kind}: reads ${read.length} entries; a row holds ${READ_MIN} to ${READ_MAX}.`)
  if (new Set(read).size !== read.length) problems.push(`${kind}: lists an entry twice.`)
  for (const entry of read) {
    if (!exists(entryPath(entry)))
      problems.push(`${kind}: ${entryPath(entry)} does not exist. Name the skill that replaced it.`)
    if (!list.skills[skillOf(entry)])
      problems.push(`${kind}: ${skillOf(entry)} has no entry under "skills" (topic and readWhen).`)
  }
  for (const id of row?.questions ?? [])
    if (!list.questions[id]) problems.push(`${kind}: question "${id}" is not under "questions".`)
  return problems
}

export function readingListProblems(list, { kinds, skills, exists }) {
  const problems = []
  for (const kind of kinds)
    if (!list.kinds[kind])
      problems.push(`${kind}: no row. Add its ${READ_MIN} to ${READ_MAX} skills and its questions.`)
  for (const [kind, row] of Object.entries(list.kinds)) {
    if (!kinds.includes(kind)) problems.push(`${kind}: no such kind of piece any more. Delete it.`)
    problems.push(...rowProblems(kind, row, list, exists))
  }
  const read = new Set(Object.values(list.kinds).flatMap((row) => row.read.map(skillOf)))
  for (const skill of skills) {
    const excluded = list.notVisual[skill]
    if (excluded && read.has(skill))
      problems.push(`${skill}: is under "notVisual" and in a row. Keep one.`)
    if (!excluded && !read.has(skill))
      problems.push(
        `${skill}: no kind of piece reads it. Add it to a row, or to "notVisual" with the reason.`
      )
  }
  for (const skill of [...Object.keys(list.skills), ...Object.keys(list.notVisual)])
    if (!skills.includes(skill)) problems.push(`${skill}: is not a skill in skills/. Delete it.`)
  const asked = new Set([
    ...list.always,
    ...Object.values(list.kinds).flatMap((row) => row.questions)
  ])
  for (const id of list.always)
    if (!list.questions[id]) problems.push(`always: question "${id}" is not under "questions".`)
  for (const id of Object.keys(list.questions))
    if (!asked.has(id)) problems.push(`question "${id}": no kind of piece answers it.`)
  return [...new Set(problems)]
}

export function kindOf(path) {
  const file = String(path).replace(/\\/g, '/').replace(/^\.\//, '')
  if (isDerived(file) || TEST_FILE.test(file)) return null
  const component = /^packages\/ui\/src\/components\/([^/]+)\/.+\.(?:vue|ts|css)$/.exec(file)
  if (component) return `component/${component[1]}`
  const block = /^packages\/ui\/blocks\/([^/]+)\/.+\.(?:vue|ts)$/.exec(file)
  if (block) return `block/${block[1]}`
  if (/^packages\/ui\/examples\/.+\.vue$/.test(file)) return 'example'
  if (/^apps\/demos\/src\/.+\.vue$/.test(file)) return 'demo'
  if (/^apps\/docs\/src\/(?:pages|components)\/.+\.vue$/.test(file)) return 'docs-page'
  if (/^apps\/docs\/content\/(?!releases\/).+\.md$/.test(file)) return 'docs-page'
  return null
}

export const kindsOf = (paths) => [...new Set(paths.map(kindOf).filter(Boolean))].sort()

export const readLine = (kind, list) => `Read for ${kind}: ${list.kinds[kind].read.join(', ')}`

export function reviewProblems(body, kinds, list) {
  const lines = String(body ?? '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replaceAll('`', '')
    .split(/\r?\n/)
  return kinds
    .filter((kind) => list.kinds[kind])
    .flatMap((kind) => {
      const line = lines.find((text) =>
        text.replace(/^[\s*-]+/, '').startsWith(`Read for ${kind}:`)
      )
      if (!line) return [`no line "Read for ${kind}: ...".`]
      const named = new Set(line.match(/azion-ui-[a-z0-9-]+(?:\/[\w./-]+\.md)?/g) ?? [])
      const missing = list.kinds[kind].read.filter((entry) => !named.has(entry))
      return missing.length ? [`"Read for ${kind}" does not name ${missing.join(', ')}.`] : []
    })
}

export const reviewRecordBlocks = (today = new Date()) =>
  today.toISOString().slice(0, 10) >= REVIEW_RECORD_BLOCKS_FROM

export const notRead = (kind, list) => {
  const read = new Set(list.kinds[kind].read.map(skillOf))
  return Object.keys(list.skills).filter((skill) => !read.has(skill))
}

export function kindReport(kind, list) {
  const row = list.kinds[kind]
  const question = (id) => `  - ${list.questions[id]}`
  return [
    `${kind}`,
    '  Read:',
    ...row.read.map(
      (entry) => `  - ${entryPath(entry)} (${list.skills[skillOf(entry)]?.topic ?? 'no topic'})`
    ),
    '  Answer:',
    ...[...list.always, ...row.questions].map(question),
    '  Not read for this kind, and when it is:',
    ...notRead(kind, list).map((skill) => `  - ${skill}: when ${list.skills[skill].readWhen}`)
  ].join('\n')
}

const short = (entry) => `\`${entry.replace(/^azion-ui-/, '')}\``

export function readingPage(list) {
  const ids = Object.keys(list.kinds)
  const before = Object.keys(list.skills)
  return [
    '# What to read, per kind of piece',
    '',
    '<!-- Written from reading-list.json by `node packages/ui/scripts/check-reading-list.mjs --write`. Edit the JSON, not this page. -->',
    '',
    'The `ui-craft` review reads only the skills of the kind of piece you changed. Each name below is',
    'the skill `skills/azion-ui-<name>/SKILL.md`. A row is the least you read: when a piece holds',
    'something another skill covers (a card with a chart), read that skill too.',
    '',
    '| Kind of piece | Read | Questions of this kind |',
    '| --- | --- | --- |',
    ...ids.map(
      (kind) =>
        `| \`${kind}\` | ${list.kinds[kind].read.map(short).join(', ')} | ${list.kinds[kind].questions.map((id) => `\`${id}\``).join(', ')} |`
    ),
    '',
    '## Questions every kind answers',
    '',
    ...list.always.map((id) => `- \`${id}\`: ${list.questions[id]}`),
    '',
    '## Questions of some kinds',
    '',
    ...Object.keys(list.questions)
      .filter((id) => !list.always.includes(id))
      .map((id) => `- \`${id}\`: ${list.questions[id]}`),
    '',
    '## What each kind does not read, and why',
    '',
    'Before this table every review went through the same 17 skills, from `usage` to `verify` below,',
    'whatever the piece was, and no review was sent to the other eight. Now a skill is read by the kinds in its',
    'second column. Its rules still hold everywhere: the gates and the questions above check them.',
    '',
    '| Skill | Read by | Not read by the others because it applies when |',
    '| --- | --- | --- |',
    ...before.map((skill) => {
      const readers = ids.filter((kind) => list.kinds[kind].read.some((e) => skillOf(e) === skill))
      const shown =
        readers.length === ids.length
          ? 'every kind'
          : readers.map((kind) => `\`${kind}\``).join(', ')
      return `| ${short(skill)} | ${shown} | ${list.skills[skill].readWhen} |`
    }),
    '',
    'No kind reads these, on purpose:',
    '',
    ...Object.entries(list.notVisual).map(([skill, why]) => `- ${short(skill)}: ${why}`),
    ''
  ].join('\n')
}
