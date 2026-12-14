import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'vue/compiler-sfc'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const OVERLAYS = new Set(['DialogContent', 'DrawerContent', 'Dialog.Content', 'Drawer.Content'])
const OWNS_SHORTCUT = new Set(['SubmitButton', 'DrawerFormFooter'])

function vueFiles(dir) {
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

const isEnterKeycap = (node) =>
  node.tag === 'Kbd' && /enter/.test(attr(node, 'key-name')?.value?.content ?? '')

const LOCAL_PART = /import\s+(\w+)\s+from\s+'(\.{1,2}\/[^']+\.vue)'/g

function partsWithKeycap(file, source) {
  const parts = new Set()
  for (const [, name, path] of source.matchAll(LOCAL_PART)) {
    const part = readFileSync(join(dirname(file), path), 'utf8')
    if (/<Kbd[^>]*key-name="enter"/s.test(part)) parts.add(name)
  }
  return parts
}

function walk(node, visit, inside = false) {
  if (!node) return
  const here = inside || (node.type === 1 && OVERLAYS.has(node.tag))
  if (node.type === 1) visit(node, here)
  for (const child of node.children ?? []) walk(child, visit, here)
  for (const branch of node.branches ?? []) walk(branch, visit, here)
}

function localParts(file, descriptor) {
  const script = `${descriptor.script?.content ?? ''}\n${descriptor.scriptSetup?.content ?? ''}`
  const parts = new Map()
  for (const match of script.matchAll(/import\s+([A-Z]\w*)\s+from\s+'(\.[^']+\.vue)'/g)) {
    parts.set(match[1], resolve(dirname(file), match[2]))
  }
  return parts
}

function rendersEnterKeycap(file, seen = new Set()) {
  if (seen.has(file)) return false
  seen.add(file)
  const { descriptor } = parse(readFileSync(file, 'utf8'), { filename: file })
  if (!descriptor.template) return false
  const parts = localParts(file, descriptor)
  let found = false
  walk(descriptor.template.ast, (node) => {
    if (isEnterKeycap(node)) found = true
    else if (parts.has(node.tag) && rendersEnterKeycap(parts.get(node.tag), seen)) found = true
  })
  return found
}

function formDialogGaps(file, base = ROOT) {
  const source = readFileSync(file, 'utf8')
  const { descriptor } = parse(source, { filename: file })
  if (!descriptor.template) return []
  const parts = localParts(file, descriptor)
  let form = false
  let keycap = false
  let delegated = false
  const keycapParts = partsWithKeycap(file, source)
  walk(descriptor.template.ast, (node, inside) => {
    if (OWNS_SHORTCUT.has(node.tag)) delegated = true
    if (!inside) return
    if (node.tag === 'form') form = true
    if (isEnterKeycap(node) || keycapParts.has(node.tag)) keycap = true
    else if (parts.has(node.tag) && rendersEnterKeycap(parts.get(node.tag))) keycap = true
  })
  if (!form || delegated) return []
  const bound = /['"]meta\+enter['"]/.test(source)
  if (bound && keycap) return []
  const missing = [bound ? '' : 'meta+enter not bound', keycap ? '' : 'no Enter Kbd on the submit']
  return [`${relative(base, file)}: ${missing.filter(Boolean).join(', ')}`]
}

test('a form dialog or drawer binds Cmd+Enter to its submit and shows the key', () => {
  const files = [...vueFiles(join(ROOT, 'blocks')), ...vueFiles(join(ROOT, 'examples'))]
  const gaps = files.flatMap(formDialogGaps)
  assert.deepEqual(
    gaps,
    [],
    `Form dialogs and drawers without the Cmd+Enter shortcut and its keycap (rules/azion-ui-keyboard.md):\n${gaps.join('\n')}`
  )
})

function fixtureDrawer(footer) {
  const dir = mkdtempSync(join(tmpdir(), 'form-dialog-shortcut-'))
  mkdirSync(join(dir, 'parts'))
  writeFileSync(
    join(dir, 'parts/form-footer.vue'),
    `<template><footer>${footer}</footer></template>\n`
  )
  writeFileSync(
    join(dir, 'form-drawer.vue'),
    [
      '<script setup lang="ts">',
      "  import FormFooter from './parts/form-footer.vue'",
      "  const shortcut = { keys: 'meta+enter' }",
      '</script>',
      '<template>',
      '  <DrawerContent><form><FormFooter /></form></DrawerContent>',
      '</template>',
      ''
    ].join('\n')
  )
  return dir
}

test('the Enter keycap may live in a part the overlay renders, and a part without it is caught', () => {
  const cases = [
    ['<button type="submit">Save<Kbd meta key-name="enter" /></button>', []],
    ['<button type="submit">Save</button>', ['form-drawer.vue: no Enter Kbd on the submit']]
  ]
  for (const [footer, expected] of cases) {
    const dir = fixtureDrawer(footer)
    try {
      assert.deepEqual(formDialogGaps(join(dir, 'form-drawer.vue'), dir), expected, footer)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
})
