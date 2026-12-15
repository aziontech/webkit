import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'vue/compiler-sfc'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const REPO = join(ROOT, '../..')
const EXAMPLES = join(ROOT, 'examples')
const DIRS = [join(ROOT, 'blocks'), EXAMPLES, join(REPO, 'apps/demos/src')]

const FACT_VALUES = new Set(['KeyValueList.Item', 'KeyValueListItem', 'SummaryFact'])
const TABLE_CELLS = new Set(['Table.Cell', 'TableCell'])

function vueFiles(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return vueFiles(path)
    return entry.name.endsWith('.vue') ? [path] : []
  })
}

const attr = (node, name) =>
  (node.props ?? []).find(
    (p) =>
      (p.type === 6 && p.name === name) ||
      (p.type === 7 && p.name === 'bind' && p.arg?.content === name)
  )

const staticValue = (node, name) => {
  const found = attr(node, name)
  return found?.type === 6 ? found.value?.content : undefined
}

const listens = (node) =>
  (node.props ?? []).some((p) => p.type === 7 && p.name === 'on' && p.arg?.content === 'click')

const spreads = (node) =>
  (node.props ?? []).some((p) => p.type === 7 && (p.name === 'bind' || p.name === 'on') && !p.arg)

const isLinkButton = (node) => node.tag === 'Button' && staticValue(node, 'variant') === 'link'
const isLink = (node) => node.tag === 'Link'

const cellSlot = (node) =>
  node.tag === 'template' &&
  (node.props ?? []).some(
    (p) => p.type === 7 && p.name === 'slot' && /^cell-/.test(p.arg?.content ?? '')
  )

function walk(node, ancestors, visit) {
  if (!node) return
  const next = node.type === 1 ? [...ancestors, node] : ancestors
  if (node.type === 1) visit(node, ancestors)
  for (const child of node.children ?? []) walk(child, next, visit)
  for (const branch of node.branches ?? []) walk(branch, next, visit)
}

function findings() {
  const out = { factLink: [], cellLink: [], deadButton: [], buttonHref: [] }
  for (const file of DIRS.flatMap(vueFiles)) {
    const { descriptor } = parse(readFileSync(file, 'utf8'), { filename: file })
    if (!descriptor.template) continue
    const where = (node) => `${relative(REPO, file)}:${node.loc.start.line}`
    walk(descriptor.template.ast, [], (node, ancestors) => {
      if (!isLink(node) && !isLinkButton(node)) return
      const inFact = ancestors.some((a) => FACT_VALUES.has(a.tag))
      const inCell = ancestors.some((a) => TABLE_CELLS.has(a.tag) || cellSlot(a))
      if (isLink(node) && inFact) out.factLink.push(where(node))
      if (isLink(node) && inCell) out.cellLink.push(where(node))
      if (!isLinkButton(node)) return
      if (attr(node, 'href')) out.buttonHref.push(where(node))
      else if (
        !file.startsWith(EXAMPLES) &&
        !listens(node) &&
        !spreads(node) &&
        staticValue(node, 'type') !== 'submit'
      )
        out.deadButton.push(where(node))
    })
  }
  return out
}

const found = findings()

const PENDING = new Set([
  'apps/demos/src/blocks/account-user-profile-profile-about.vue',
  'apps/demos/src/blocks/detail-customer-customer-details-panel.vue',
  'apps/demos/src/blocks/detail-environment-environment-summary-card.vue',
  'apps/demos/src/blocks/resource-detail-resource-summary-card.vue',
  'apps/demos/src/blocks/view-revocation-lists-revocation-list-facts.vue',
  'apps/demos/src/pages/demo-index-page.vue',
  'packages/ui/blocks/account/account-user-profile/parts/profile-about.vue',
  'packages/ui/blocks/detail/detail-customer/parts/customer-details-panel.vue',
  'packages/ui/blocks/detail/detail-environment/parts/environment-summary-card.vue',
  'packages/ui/blocks/detail/detail-resource/parts/resource-summary-card.vue',
  'packages/ui/blocks/detail/detail-resource/variants/first-deploy.vue',
  'packages/ui/blocks/detail/detail-resource/variants/policy.vue',
  'packages/ui/blocks/view/view-revocation-lists/parts/revocation-list-facts.vue'
])
const pendingFindings = []
const pending = (entries) => {
  pendingFindings.push(...entries)
  return entries.filter((entry) => !PENDING.has(entry.replace(/:\d+$/, '')))
}

test('a value that opens something in a fact list is a TableCellLink, not a Link (DL7)', () => {
  assert.deepEqual(
    pending(found.factLink),
    [],
    'draw the value as TableCellLink (href or to, destination) inside KeyValueList.Item or SummaryFact'
  )
})

test('a name in a table cell is a TableCellLink, never a Link (LNK-1)', () => {
  assert.deepEqual(
    pending(found.cellLink),
    [],
    'use TableCellLink, with clickable when it opens a drawer'
  )
})

test('a Button variant="link" that goes to an address is a Link (DL3)', () => {
  assert.deepEqual(pending(found.buttonHref), [], 'replace the Button with Link and keep its href')
})

test('a Button variant="link" in a block or a demo does something: it listens to click or submits (DL5)', () => {
  assert.deepEqual(
    pending(found.deadButton),
    [],
    'give the action a click handler, make it a Link with href, or draw it as plain text'
  )
})

test('the list of blocks waiting for their F13 port only shrinks', () => {
  const offenders = new Set(pendingFindings.map((entry) => entry.replace(/:\d+$/, '')))
  const fixed = [...PENDING].filter((file) => !offenders.has(file))
  assert.deepEqual(fixed, [], `Remove these fixed files from PENDING:\n${fixed.join('\n')}`)
})
