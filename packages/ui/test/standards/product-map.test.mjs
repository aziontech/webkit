import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const REPO_ROOT = resolve(PKG_ROOT, '..', '..')
const SOURCES = [
  'skills/azion-ui-product-screens/references/console-screens.md',
  'skills/azion-ui-states/SKILL.md',
  'fragments/AGENTS.md'
]
const BLOCK_ID = /`([a-z]+(?:-[a-z]+)*\/[a-z]+(?:-[a-z]+)+)`((?:[^`|\n;:]*`[A-Z][A-Za-z]+`)*)/g
const VARIANT = /`([A-Z][A-Za-z]+)`/g

function blocks() {
  const out = new Map()
  const root = join(PKG_ROOT, 'blocks')
  for (const group of readdirSync(root, { withFileTypes: true })) {
    if (!group.isDirectory()) continue
    for (const block of readdirSync(join(root, group.name), { withFileTypes: true })) {
      if (!block.isDirectory()) continue
      const meta = JSON.parse(
        readFileSync(join(root, group.name, block.name, 'block.json'), 'utf8')
      )
      out.set(meta.id, new Set((meta.variants ?? []).map((variant) => variant.name)))
    }
  }
  return out
}

test('every block id the product map names exists, and every variant in its tables', () => {
  const known = blocks()
  const groups = new Set([...known.keys()].map((id) => id.split('/')[0]))
  const missing = []
  let cited = 0
  for (const rel of SOURCES) {
    for (const line of readFileSync(join(REPO_ROOT, rel), 'utf8').split('\n')) {
      const row = line.startsWith('|')
      for (const [, id, tail] of line.matchAll(BLOCK_ID)) {
        if (!groups.has(id.split('/')[0])) continue
        cited += 1
        if (!known.has(id)) {
          missing.push(`${rel}: block ${id}`)
          continue
        }
        if (!row) continue
        for (const [, name] of tail.matchAll(VARIANT)) {
          if (!known.get(id).has(name)) missing.push(`${rel}: ${id} has no variant ${name}`)
        }
      }
    }
  }
  assert.ok(cited > 60, `only ${cited} block ids found: the pattern no longer reads the map`)
  assert.deepEqual(missing, [])
})
