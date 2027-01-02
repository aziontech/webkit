import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

import { brandColors } from '@aziontech/theme/brand-palette'

import { brandContentLlms } from '../plugins/docs-plugin.ts'
import { AREA_PAGES, OFFICE_TEMPLATES } from '../src/lib/areas.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const MODELS = ['slides', 'documents', 'spreadsheets']
const PAPER = '#FFFFFF'
const LOGO_INKS = ['#1E1E1E', '#F2F2F2']

test('each office template is a written model page with a spec block and a share check', () => {
  assert.deepEqual(
    OFFICE_TEMPLATES,
    MODELS.map((name) => `/marketing/${name}`)
  )
  for (const name of MODELS) {
    const page = AREA_PAGES.find((item) => item.path === `/marketing/${name}`)
    assert.equal(page?.markdown, `apps/docs/content/templates/${name}.md`, name)
    assert.equal(page?.llms, `/templates/${name}.md`, name)
    assert.ok(page?.team, `${name} is for the Azion team`)
    const text = read(`content/templates/${name}.md`)
    assert.match(text, new RegExp(`^page: /marketing/${name}$`, 'm'), name)
    assert.match(text, /^## Spec for agents$/m, name)
    assert.match(text, /^```yaml$/m, name)
    assert.match(text, /^## Build it with an agent$/m, name)
    assert.match(text, /^## Before you share an? \w+$/m, name)
    assert.match(text, /\(\/templates\/agent-skill\.md\)/, name)
    assert.match(text, /Rubik/, name)
    assert.match(text, /Roboto Mono/, name)
  }
})

test('every model and the agent skill send the builder to the generator, which exists', () => {
  for (const file of [
    'README.md',
    'brand.py',
    'make_deck.py',
    'make_docs.py',
    'make_sheet.py',
    'render.sh'
  ])
    assert.ok(existsSync(new URL(`../templates-generator/${file}`, import.meta.url)), file)
  for (const name of [...MODELS, 'agent-skill'])
    assert.match(read(`content/templates/${name}.md`), /`apps\/docs\/templates-generator\/`/, name)
})

test('the office templates use only brand palette colors, white paper and the logo inks', () => {
  const allowed = new Set([...brandColors.map((color) => color.hex), PAPER, ...LOGO_INKS])
  for (const name of [...MODELS, 'agent-skill']) {
    const hexes = read(`content/templates/${name}.md`).match(/#[0-9A-Fa-f]{6}\b/g) ?? []
    for (const hex of hexes) assert.ok(allowed.has(hex.toUpperCase()), `${name}: ${hex}`)
  }
})

test('the agent skill sends the agent to every live model and carries no values of its own', () => {
  const skill = read('content/templates/agent-skill.md')
  assert.match(skill, /^name: azion-office-templates$/m)
  for (const name of MODELS)
    assert.ok(skill.includes(`https://design.azion.run/templates/${name}.md`), name)
  assert.doesNotMatch(skill, /#[0-9A-Fa-f]{6}\b/)
  assert.doesNotMatch(skill, /^page: /m)
})

test('the office templates stay behind Azion SSO: noindex, not in site search or the public llms index', () => {
  assert.doesNotMatch(brandContentLlms(), /\/templates\//)
  assert.match(
    read('src/pages/area-doc-page.vue'),
    /page\.value\?\.team \? \[\{ name: 'robots', content: 'noindex, nofollow' \}\]/
  )
  assert.match(read('src/components/search-command.vue'), /item\.area === area && !item\.team/)
  for (const file of [
    '../../packages/ui/scripts/build-llms.mjs',
    '../../packages/ui-mcp/src/server.js'
  ])
    assert.doesNotMatch(read(file), /llms\/templates/, file)
})

const plain = (cell: string) => cell.replace(/\s*\(.*\)$/, '').trim()

function tableRows(text: string, heading: string) {
  const section = text.split(new RegExp(`^## ${heading}$`, 'm'))[1]?.split(/^## /m)[0] ?? ''
  const rows = [...section.matchAll(/^\|(.+)\|$/gm)].map((row) =>
    row[1].split('|').map((cell) => cell.trim())
  )
  const [head, , ...body] = rows
  return body.map((row) => Object.fromEntries(head.map((name, index) => [plain(name), row[index]])))
}

function specStyles(text: string) {
  const block = text.split(/^ {2}styles:$/m)[1]?.split(/^ {2}\w/m)[0] ?? ''
  return new Map(
    [...block.matchAll(/^ {4}([\w ]+): \{ (.+) \}$/gm)].map((line) => [
      line[1],
      Object.fromEntries(
        [...line[2].replace(/\{[^}]*\}/g, '').matchAll(/(\w+): (-?[\d.]+)(?=[,\s]|$)/g)].map(
          (pair) => [pair[1], Number(pair[2])]
        )
      )
    ])
  )
}

function styleDrift(text: string, model: 'slides' | 'documents') {
  const styles = specStyles(text)
  const drift: string[] = []
  const rows = tableRows(text, model === 'slides' ? 'Type' : 'Styles')
  for (const row of rows) {
    const label = plain(row.Style)
    const key =
      model === 'documents'
        ? label
        : label === 'Small body'
          ? 'small'
          : label.toLowerCase().replaceAll(' ', '_')
    const spec = styles.get(key)
    if (!spec) {
      drift.push(`${key}: missing`)
      continue
    }
    const [before, after] = (row['Space before / after'] ?? '').split('/').map(Number.parseFloat)
    const table: Record<string, number> =
      model === 'slides'
        ? { pt: Number.parseFloat(row.Size), leading_pt: Number.parseFloat(row.Leading) }
        : { pt: Number.parseFloat(row.Size), line: Number.parseFloat(row.Line), before, after }
    for (const [name, value] of Object.entries(table))
      if (spec[name] !== undefined && spec[name] !== value)
        drift.push(`${key}.${name}: table ${value}, spec ${spec[name]}`)
  }
  return { drift, count: rows.length }
}

test('the style tables and the spec for agents of the slides and documents models agree', () => {
  for (const model of ['slides', 'documents'] as const) {
    const text = read(`content/templates/${model}.md`)
    const { drift, count } = styleDrift(text, model)
    assert.ok(count >= 11, model)
    assert.deepEqual(drift, [], model)
  }
  const documents = read('content/templates/documents.md')
  assert.deepEqual(
    styleDrift(documents.replace(/^(\| Quote .*)\| 12 \/ 4 pt /m, '$1| 12 / 12 pt '), 'documents')
      .drift,
    ['Quote.after: table 12, spec 4']
  )
  assert.deepEqual(
    styleDrift(documents.replace(/^ {4}Attribution: .*\n/m, ''), 'documents').drift,
    ['Attribution: missing']
  )
})
