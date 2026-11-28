import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'vue/compiler-sfc'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const BUTTONS = new Set(['Button', 'button', 'IconButton', 'SplitButton', 'SearchTrigger'])
const LISTS_KEYS = new Set([
  'src/components/content/kbd',
  'src/components/overlay/shortcuts-dialog/shortcuts-dialog.vue',
  'src/components/content/console-mockup/parts/console-mockup-shell.vue',
  'examples/kbd'
])

function vueFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return vueFiles(path)
    return entry.name.endsWith('.vue') ? [path] : []
  })
}

const classOf = (node) =>
  (node.props ?? [])
    .filter(
      (p) =>
        (p.type === 6 && p.name === 'class') ||
        (p.type === 7 && p.name === 'bind' && p.arg?.content === 'class')
    )
    .map((p) => (p.type === 6 ? (p.value?.content ?? '') : (p.exp?.content ?? '')))
    .join(' ')

const hidesOnTouch = (node) => /(^|[\s'"`])pointer-coarse:hidden!?([\s'"`]|$)/.test(classOf(node))

function touchKeycaps(file) {
  const { descriptor } = parse(readFileSync(file, 'utf8'), { filename: file })
  if (!descriptor.template) return []
  const found = []
  const visit = (node, covered) => {
    if (!node) return
    const element = node.type === 1
    const safe = covered || (element && (BUTTONS.has(node.tag) || hidesOnTouch(node)))
    if (element && node.tag === 'Kbd' && !safe) {
      found.push(`${relative(ROOT, file)}:${node.loc.start.line}`)
    }
    for (const child of node.children ?? []) visit(child, safe)
    for (const branch of node.branches ?? []) visit(branch, safe)
  }
  visit(descriptor.template.ast, false)
  return found
}

test('a keyboard shortcut hint is hidden on a touch screen: in a button, or under pointer-coarse:hidden', () => {
  const files = [
    ...vueFiles(join(ROOT, 'blocks')),
    ...vueFiles(join(ROOT, 'examples')),
    ...vueFiles(join(ROOT, 'src/components'))
  ].filter((file) => ![...LISTS_KEYS].some((skip) => relative(ROOT, file).startsWith(skip)))
  const shown = files.flatMap(touchKeycaps)
  assert.deepEqual(shown, [], `Kbd hints still shown on touch screens:\n${shown.join('\n')}`)
})
