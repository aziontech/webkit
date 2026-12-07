import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'vue/compiler-sfc'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const DEMOS = join(ROOT, '../../apps/demos/src')

// The glyphs `directionalIconClass` mirrors (src/utils/directional-icons.ts).
const DIRECTIONAL_TOKEN =
  /(?:^|\s)az-(?:(?:(?:circle-)?(?:chevron|arrow)|chevrons|arrow-down|caret)-(?:left|right)|arrow-(?:left|right)-to-line|log-in|log-out|reply|undo)(?=\s|$)/

function vueFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : vueFiles(path)
    return entry.name.endsWith('.vue') ? [path] : []
  })
}

function unmirrored(file) {
  const { descriptor } = parse(readFileSync(file, 'utf8'), { filename: file })
  if (!descriptor.template) return []
  const gaps = []
  const walk = (node) => {
    if (!node) return
    if (node.type === 1 && node.tag === 'i') {
      const staticClass = node.props.find((prop) => prop.type === 6 && prop.name === 'class')
      const value = staticClass?.value?.content ?? ''
      const mirrored = node.props.some((prop) =>
        /rtl:/.test(prop.type === 6 ? (prop.value?.content ?? '') : (prop.exp?.content ?? ''))
      )
      if (DIRECTIONAL_TOKEN.test(value) && !mirrored)
        gaps.push(
          `${relative(ROOT, file)}:${node.loc.start.line} ${value.match(DIRECTIONAL_TOKEN)[0].trim()}`
        )
    }
    for (const child of node.children ?? []) walk(child)
    for (const branch of node.branches ?? []) walk(branch)
  }
  walk(descriptor.template.ast)
  return gaps
}

// Button and IconButton mirror a directional icon in right-to-left through `directionalIconClass`;
// a raw `<i>` glyph does not, so an arrow or chevron drawn by hand in a block points the wrong way
// once the row reverses (A7-R6-8). Add `rtl:-scale-x-100`, or bind `directionalIconClass(icon)`.
test('every raw directional glyph in a block or the demos mirrors in right-to-left', () => {
  const gaps = [...vueFiles(join(ROOT, 'blocks')), ...vueFiles(DEMOS)].flatMap(unmirrored)
  assert.deepEqual(gaps, [], `Mirror these glyphs with rtl:-scale-x-100:\n${gaps.join('\n')}`)
})
