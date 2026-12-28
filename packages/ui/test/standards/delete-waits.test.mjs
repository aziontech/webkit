import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const BLOCKS = join(dirname(fileURLToPath(import.meta.url)), '../../blocks')

const SELF_FILTER = /(?<![\w.])((?:\w+\.)*\w+)\s*=\s*(?:toRaw\(\s*)?\1\s*\)?\s*\.filter\(/g
const SPLICE_OUT = /\b[\w.]+\.splice\(\s*[\w.]+\s*,\s*1\b/g

// A list a block may shorten by itself, with the reason: the entry is not a saved record, or the
// removal offers Undo.
const EXEMPT = {
  'ai/ai-chat/parts/ai-chat-history.vue': 'discards a draft with Undo in the toast',
  'create/create-page/parts/create-zone-form.vue': 'rows of an unsaved form, with Undo',
  'create/create-ticket/parts/ticket-description-field.vue': 'files not sent yet',
  'edit/edit-resource/use-deployable-settings.ts': 'rows of an unsaved form',
  'edit/edit-variables/composables/use-variables-form.ts': 'rows of an unsaved form',
  'view/view-events-explorer/composables/use-saved-queries.ts': 'deletes with Undo in the toast',
  'view/view-file-browser/parts/upload-drawer.vue': 'files not sent yet',
  'view/view-query-editor/composables/use-query-editor-deletes.ts': 'selection keys, not rows',
  'view/view-rule-list/composables/use-rule-behaviors.ts': 'rows of an unsaved form',
  'view/view-rule-list/composables/use-rule-list-reorder.ts': 'moves a rule in the draft order',
  'view/view-rule-list/lib/rule-builder.ts': 'moves a row of an unsaved form',
  'view/view-rule-list/lib/rule-list.ts': 'moves a rule in the draft order'
}

export function selfRemovals(source) {
  return [...source.matchAll(SELF_FILTER), ...source.matchAll(SPLICE_OUT)].map((match) => match[0])
}

function blockFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === 'variants' ? [] : blockFiles(path)
    return /\.(vue|ts)$/.test(entry.name) && !entry.name.startsWith('sample') ? [path] : []
  })
}

const removing = blockFiles(BLOCKS).flatMap((file) => {
  const found = selfRemovals(readFileSync(file, 'utf8'))
  return found.length ? [{ file: relative(BLOCKS, file).split(sep).join('/'), found }] : []
})

test('the detector fires on a list that drops its own row', () => {
  const removals = [
    `items.value = items.value.filter((item) => item.id !== id)`,
    `rows.value = rows.value\n      .filter((row) => !keys.has(row.id))`,
    `form.domains = toRaw(form.domains).filter((domain) => domain.id !== id)`,
    `items.value.splice(index, 1)`
  ]
  for (const source of removals) assert.equal(selfRemovals(source).length, 1, source)
})

test('the detector stays silent on a derived list and an insert', () => {
  const derived = [
    `const items = computed(() => props.items.filter((item) => item.enabled))`,
    `moving.value = selected.value.filter((item) => item.kind === 'file')`,
    `next.splice(index, 0, thread)`,
    `items.value = items.value.map((item) => item)`
  ]
  for (const source of derived) assert.deepEqual(selfRemovals(source), [], source)
})

test('no block takes a saved record out of its own list', () => {
  const offenders = removing
    .filter(({ file }) => !EXEMPT[file])
    .map(({ file, found }) => `${file}: ${found.join(', ')}`)
  assert.deepEqual(
    offenders,
    [],
    'a confirmed delete emits and waits: take deleting and deleteError, and let the row leave when ' +
      'the app removes it from its data (contributing/rules/blocks.md)'
  )
})

test('every exemption still applies', () => {
  const files = new Set(removing.map(({ file }) => file))
  assert.deepEqual(
    Object.keys(EXEMPT).filter((file) => !files.has(file)),
    []
  )
})
