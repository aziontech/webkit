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

const isButton = (node) => /button$/i.test(node.tag)

function standaloneKeycaps(file) {
  const { descriptor } = parse(readFileSync(file, 'utf8'), { filename: file })
  if (!descriptor.template) return []
  const gaps = []
  const walk = (node, inButton) => {
    if (!node) return
    const here = node.type === 1 && isButton(node)
    if (node.type === 1 && node.tag === 'Kbd' && !inButton)
      gaps.push(`${relative(ROOT, file)}:${node.loc.start.line} Kbd`)
    for (const child of node.children ?? []) walk(child, inButton || here)
    for (const branch of node.branches ?? []) walk(branch, inButton || here)
  }
  walk(descriptor.template.ast, false)
  return gaps
}

// A keycap in a block is the shortcut hint of the button it sits in. Kbd hides inside a button
// on a coarse pointer (a phone has no keyboard to press it with), so a keycap outside one would
// still show on a touch screen (A5P3-144/145, R2-C-3).
test('every block Kbd sits inside the button it is the shortcut of', () => {
  const gaps = vueFiles(join(ROOT, 'blocks')).flatMap(standaloneKeycaps)
  assert.deepEqual(
    gaps,
    [],
    `Move these keycaps into their button, or hide the hint on a coarse pointer:\n${gaps.join('\n')}`
  )
})
