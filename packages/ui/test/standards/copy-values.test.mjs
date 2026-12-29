import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'vue/compiler-sfc'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const REPO = join(ROOT, '../..')
const DIRS = [
  join(ROOT, 'blocks'),
  join(ROOT, 'examples'),
  join(REPO, 'apps/docs/src'),
  join(REPO, 'apps/demos/src')
]
const DERIVED = join(REPO, 'apps/demos/src/blocks')
const COPY = /^(?:CopyButton|copy-button)$/
const TEXT = /^(?:span|bdi|code|p|div|strong|samp|output)$/
const CELL = /^cell-/

const ELEMENT = 1
const BLANK_OR_NOTE = (node) => node.type === 3 || (node.type === 2 && !node.content.trim())

const isPlainText = (node) => {
  if (node.type === 2 || node.type === 5) return true
  if (node.type !== ELEMENT || !TEXT.test(node.tag)) return false
  const shown = node.children.filter((child) => !BLANK_OR_NOTE(child))
  return shown.length > 0 && shown.every(isPlainText)
}

const isCell = (node) =>
  node.tag === 'template' &&
  node.props.some(
    (prop) => prop.type === 7 && prop.name === 'slot' && CELL.test(prop.arg?.content ?? '')
  )

export function handMadeCopies(source) {
  const { descriptor } = parse(source)
  if (!descriptor.template?.ast) return []
  const found = []
  const visit = (node) => {
    if (node.type === ELEMENT && isCell(node)) return
    const children = (node.children ?? []).filter((child) => !BLANK_OR_NOTE(child))
    children.forEach((child, index) => {
      const before = children[index - 1]
      if (child.type === ELEMENT && COPY.test(child.tag) && before && isPlainText(before))
        found.push(child.loc.start.line)
      visit(child)
    })
  }
  visit(descriptor.template.ast)
  return found
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === 'node_modules' || name === 'dist' || path === DERIVED) return []
    if (statSync(path).isDirectory()) return walk(path)
    return name.endsWith('.vue') ? [path] : []
  })

test('a value to copy is a CopyText, never text with a CopyButton placed by hand', () => {
  const found = DIRS.flatMap(walk).flatMap((file) =>
    handMadeCopies(readFileSync(file, 'utf8')).map((line) => `${relative(REPO, file)}:${line}`)
  )
  assert.deepEqual(
    found,
    [],
    `Use CopyText (bordered off for a fact), which keeps the value on one line with the button in the middle:\n${found.join('\n')}`
  )
})

test('the check fires on a hand-made pair and stays silent on the parts that own the line', () => {
  const count = (template) => handMadeCopies(`<template>${template}</template>`).length
  assert.equal(
    count('<div><span class="break-all">{{ url }}</span><CopyButton :value="url" /></div>'),
    1
  )
  assert.equal(count('<p>ID <bdi>{{ id }}</bdi> <CopyButton :value="id" /></p>'), 1)
  assert.equal(count('<div><span><bdi>{{ id }}</bdi></span><copy-button :value="id" /></div>'), 1)
  assert.equal(count('<CopyText :value="url" />'), 0)
  assert.equal(count('<InputGroup><Input readonly /><CopyButton :value="url" /></InputGroup>'), 0)
  assert.equal(
    count(
      '<DataTable><template #cell-ip="{ value }"><span>{{ value }}</span><CopyButton :value="value" /></template></DataTable>'
    ),
    0
  )
})
