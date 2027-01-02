import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'vue/compiler-sfc'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')

function vueFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return vueFiles(path)
    return entry.name.endsWith('.vue') ? [path] : []
  })
}

const has = (node, name) =>
  (node.props ?? []).some(
    (p) =>
      (p.type === 6 && p.name === name) ||
      (p.type === 7 && p.name === 'bind' && p.arg?.content === name)
  )

const isRequiredControl = (node) =>
  (node.props ?? []).some((p) => p.type === 6 && p.name === 'required')

function each(node, visit) {
  if (!node) return
  if (node.type === 1) visit(node)
  for (const child of node.children ?? []) each(child, visit)
  for (const branch of node.branches ?? []) each(branch, visit)
}

function holdsRequiredControl(row) {
  let found = false
  const look = (node) => {
    if (!node || found) return
    if (node.type === 1 && node !== row && node.tag === 'SettingsRow') return
    if (node.type === 1 && node !== row && isRequiredControl(node)) found = true
    for (const child of node.children ?? []) look(child)
    for (const branch of node.branches ?? []) look(branch)
  }
  look(row)
  return found
}

function unmarkedRows(file) {
  const { descriptor } = parse(readFileSync(file, 'utf8'), { filename: file })
  if (!descriptor.template) return []
  const gaps = []
  each(descriptor.template.ast, (node) => {
    if (node.tag !== 'SettingsRow' || has(node, 'required')) return
    if (holdsRequiredControl(node))
      gaps.push(`${relative(ROOT, file)}:${node.loc.start.line} SettingsRow`)
  })
  return gaps
}

test('a block SettingsRow whose control is always required sets required (REQ-1)', () => {
  const gaps = vueFiles(join(ROOT, 'blocks')).flatMap(unmarkedRows)
  assert.deepEqual(gaps, [], `Add \`required\` to these rows:\n${gaps.join('\n')}`)
})
