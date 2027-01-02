import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../../..')
const RULE = 'skills/azion-ui-microcopy/references/permission-labels.md'
const SOURCES = [
  'packages/ui/blocks',
  'packages/ui/examples',
  'apps/demos/src/pages',
  'apps/demos/src/lib'
]
const PRODUCTS = ['Edge DNS', 'Object Storage', 'SQL Database']

const read = (file) => readFileSync(join(ROOT, file), 'utf8')

const resourceNames = () => {
  const list = read(RULE).match(/Resource names: ([\s\S]*?)\.\n/)?.[1] ?? ''
  return [...list.matchAll(/`([^`]+)`/g)].map((match) => match[1])
}

const NAMES = [...resourceNames(), ...PRODUCTS]

const permissionIssue = (label) => {
  const [verb, ...rest] = label.split(' ')
  if (!/^[A-Z][a-z]+$/.test(verb)) return 'starts with a capitalized verb'
  const what = rest.join(' ')
  if (NAMES.includes(what)) return null
  const name = NAMES.find((known) => known.toLowerCase() === what.toLowerCase())
  if (name) return `writes the name as ${name}`
  return what === what.toLowerCase() ? null : 'keeps every word that is not a name lowercase'
}

const files = SOURCES.flatMap((dir) =>
  readdirSync(join(ROOT, dir), { recursive: true })
    .map((file) => join(ROOT, dir, String(file)))
    .filter((file) => /\.(vue|ts|json)$/.test(file))
)

const optionLists = (text) =>
  [...text.matchAll(/label: 'Permissions'[\s\S]*?options: \[([\s\S]*?)\n\s*\]/g)].flatMap((match) =>
    [...match[1].matchAll(/label: '([^']+)'/g)].map((option) => option[1])
  )

const permissionKeys = (text) =>
  [
    ...text.matchAll(
      /\b(?:permission[A-Z]\w*(?:View|Edit|Manage|Delete)|allPermissions): '([^']+)'/g
    )
  ].map((match) => match[1])

test('the rule lists its resource names', () => {
  for (const name of ['Domains', 'Teams', 'Certificates', 'Personal Tokens'])
    assert.ok(NAMES.includes(name), name)
})

test('a permission label is sentence case and keeps product and resource names', () => {
  for (const label of [
    'Edit billing',
    'View logs',
    'Edit Domains',
    'View Object Storage',
    'All permissions'
  ])
    assert.equal(permissionIssue(label), null, label)
  for (const label of ['Edit Billing', 'Edit domains', 'Manage Personal tokens', 'edit Domains'])
    assert.notEqual(permissionIssue(label), null, label)
})

test('every permission a block, example or demo lists follows the rule', () => {
  const found = []
  let seen = 0
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    for (const label of [...permissionKeys(text), ...optionLists(text)]) {
      seen += 1
      const issue = permissionIssue(label)
      if (issue) found.push(`${relative(ROOT, file)}: "${label}" ${issue}`)
    }
  }
  assert.ok(seen >= 20, `only ${seen} permission labels found`)
  assert.deepEqual(found, [], `See ${RULE}`)
})

test('the team permissions visual names its resources with their capitals', () => {
  const messages = JSON.parse(read('packages/ui/messages/en/console-mockup.json'))
  const visual = read('packages/ui/src/assets/visuals/team-permissions-fragment.vue')
  const nouns = [...visual.matchAll(/key: '(\w+)', label: t\('(consoleMockup\.\w+)'\), view:/g)]
  assert.equal(nouns.length, 4)
  for (const [, , key] of nouns)
    assert.equal(
      permissionIssue(messages['consoleMockup.editResource'].replace('{resource}', messages[key])),
      null,
      key
    )
})

const HALF_NAME = new RegExp(
  `(['"\`>])(${resourceNames()
    .filter((name) => name.includes(' '))
    .map((name) => name[0] + name.slice(1).toLowerCase())
    .join('|')})(?=['"\`<]| - )`,
  'g'
)
const halfNames = (text) => [...text.matchAll(HALF_NAME)].map((match) => match[2])

test('the name check fires on a title that drops a capital and leaves items alone', () => {
  assert.deepEqual(halfNames(`title: 'Personal tokens'`), ['Personal tokens'])
  assert.deepEqual(halfNames('title: `Custom pages - ${NAME}`'), ['Custom pages'])
  assert.deepEqual(halfNames(`label: 'Personal Tokens', empty: 'No personal tokens yet'`), [])
})

test('a resource name keeps its capitals where it stands alone', () => {
  const sources = [
    ...files,
    join(ROOT, 'apps/demos/src/routes/app.ts'),
    join(ROOT, 'packages/ui/messages/en/console-mockup.json')
  ]
  const found = sources.flatMap((file) =>
    halfNames(readFileSync(file, 'utf8')).map((name) => `${relative(ROOT, file)}: "${name}"`)
  )
  assert.deepEqual(found, [], `See ${RULE}`)
})
