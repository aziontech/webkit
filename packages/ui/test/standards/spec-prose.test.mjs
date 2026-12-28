import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { checkSpecFile, specFiles } from '../../../../contributing/hooks/lib/spec-integrity.mjs'
import {
  CONSTRAINTS_PATH,
  constraintsReferenceErrors,
  getSection,
  historyErrors,
  missingCanonicalConstraints,
  parseSpecFile,
  parseTable2
} from '../../../../contributing/hooks/lib/spec.mjs'
import { EXAMPLE_AGGREGATE_STEMS } from '../../scripts/lib/naming-rules.mjs'

const SPECS = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../.specs')

const RETIRED_EXAMPLE = new RegExp(
  `\`(?:${Object.keys(EXAMPLE_AGGREGATE_STEMS).join('|')})\\.vue\`|one-example-per-variant|composite stor(?:y|ies)|Default ?\\+ ?Types`
)
const PHRASES = [
  ['stock key or role line', /where applicable|uses appropriate roles/],
  [
    'stock states line',
    /^- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`$/m
  ],
  ['long focus ring', /focus-visible:ring-(?:2\b|\(--ring-color\))/],
  ['provenance note', /design sample|autodocs/i],
  ['retired example name', RETIRED_EXAMPLE]
]

const pascal = (name) => name.replace(/(?:^|-)([a-z0-9])/g, (_, c) => c.toUpperCase())
const withoutFences = (text) => text.replace(/^```[\s\S]*?^```/gm, '')
const withoutConstraints = (text) => text.split(/^## Constraints/m)[0]

function proseErrors(body, name) {
  const errors = []
  const prose = withoutConstraints(withoutFences(body))
  const h1 = prose.match(/^# (.+?) — Component Spec$/m)?.[1]
  if (name && h1?.toLowerCase() !== pascal(name).toLowerCase())
    errors.push(`the H1 is "${h1}", not "${pascal(name)}"`)
  const headings = prose.match(/^## .+$/gm) ?? []
  for (const h of new Set(headings.filter((h, i) => headings.indexOf(h) !== i)))
    errors.push(`"${h}" appears twice`)
  for (const line of prose.split('\n'))
    if (/^- Bundle budget:/.test(line) && /\d\s?kB\b/i.test(line))
      errors.push('the bundle budget is copied from .size-limit.json')
  for (const [label, re] of PHRASES) if (re.test(prose)) errors.push(label)
  return errors
}

function contractErrors(body) {
  const errors = []
  const rows = (heading, overflow) => parseTable2(getSection(body, heading) ?? '', overflow) ?? []
  for (const row of rows('Props', 'type'))
    if ('jsdoc' in row && !row.jsdoc) errors.push(`prop ${row.prop} has no JSDoc`)
  for (const row of rows('Events', 'payload')) {
    const event = (row.event ?? '').replaceAll('`', '').trim()
    if (/[A-Z]/.test(event) && !event.startsWith('update:'))
      errors.push(`event ${event} is not kebab-case`)
  }
  if (/\|\s*`#[0-9a-f]{3,8}`\s*\|/i.test(getSection(body, 'Tokens') ?? ''))
    errors.push('the Tokens table maps a region to a hex colour')
  errors.push(...constraintsReferenceErrors(body))
  return errors
}

const read = (file) => parseSpecFile(resolve(SPECS, file))

test('no spec states a stale size, a wrong title, template filler or a retired example name', () => {
  const found = specFiles(SPECS).flatMap((file) => {
    const { body } = read(file)
    return proseErrors(body, file.replace(/\.md$/, '')).map((e) => `${file}: ${e}`)
  })
  assert.deepEqual(found, [])
})

test('every spec has JSDoc on its props, kebab-case events, tokens and the link to the constraints', () => {
  const found = specFiles(SPECS).flatMap((file) =>
    contractErrors(read(file).body).map((e) => `${file}: ${e}`)
  )
  assert.deepEqual(found, [])
})

test('the template teaches nothing the gates block', () => {
  const { body } = read('_template.md')
  const prose = withoutConstraints(withoutFences(body)).replace(/<!--[\s\S]*?-->/g, '')
  assert.deepEqual(
    PHRASES.filter(([, re]) => re.test(prose)).map(([label]) => label),
    []
  )
  assert.deepEqual([...constraintsReferenceErrors(body), ...historyErrors(body)], [])
})

test('no spec carries a decision section, an internal code or a decision credit', () => {
  const found = specFiles(SPECS).flatMap((file) =>
    historyErrors(read(file).body).map((e) => `${file}: ${e}`)
  )
  assert.deepEqual(found, [])
})

test('the constraints live in one file, which keeps every rule', () => {
  assert.deepEqual(missingCanonicalConstraints(readFileSync(CONSTRAINTS_PATH, 'utf-8')), [])
})

test('each broken fixture is caught by its check', () => {
  const errors = (file) => contractErrors(read(`__fixtures__/${file}`).body).join('\n')
  assert.match(errors('_missing-jsdoc.md'), /has no JSDoc/)
  assert.match(errors('_kebab-event.md'), /onClick is not kebab-case/)
  assert.match(errors('_hex-token.md'), /hex colour/)
  assert.match(errors('_missing-constraints.md'), /section missing/)
  const checksum = checkSpecFile(
    resolve(SPECS, '__fixtures__/_bad-checksum.md'),
    resolve(SPECS, '..')
  )
  assert.ok(checksum.some((e) => e.kind === 'checksum'))
})

test('the prose check fires on each mistake and stays silent on a correct spec', () => {
  const good =
    '# IconButton — Component Spec\n\n## States\n\n- Visual states: `default`, `hover`\n\n## Performance\n\n- Bundle budget: the `icon-button` entry in `.size-limit.json`\n'
  assert.deepEqual(proseErrors(good, 'icon-button'), [])
  const bad = good
    .replace('IconButton', 'Icon Button')
    .replace('the `icon-button` entry', '12.5 kB gzip')
    .concat(
      '\n## States\n\n- Keyboard map: `Escape` closes overlays where applicable.\n- `variants.vue`, from the design sample\n- `focus-visible:ring-2`\n- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`\n'
    )
  assert.equal(proseErrors(bad, 'icon-button').length, 8)
})
