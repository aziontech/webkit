import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'vue/compiler-sfc'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const REPO = join(ROOT, '../..')
const DIRS = [
  join(ROOT, 'src'),
  join(ROOT, 'blocks'),
  join(ROOT, 'examples'),
  join(REPO, 'apps/docs/src'),
  join(REPO, 'apps/demos/src')
]
const DERIVED = join(REPO, 'apps/demos/src/blocks')
const FACT = /^(?:dd|KeyValueList\.Item|KeyValueListItem|SummaryFact)$/
const CUT = /(?:^|[\s'"`:])(?:truncate|text-ellipsis|line-clamp-(?!none)[\w[\]()-]+)(?=$|[\s'"`])/

export function cutFacts(source) {
  const { descriptor } = parse(source)
  if (!descriptor.template?.ast) return []
  const found = []
  const visit = (node, inFact) => {
    if (node.type === 1) {
      const classes = node.props
        .map((prop) => {
          if (prop.type === 6 && prop.name === 'class') return prop.value?.content ?? ''
          if (prop.type === 7 && prop.arg?.content === 'class') return prop.exp?.content ?? ''
          return ''
        })
        .join(' ')
      if ((inFact || node.tag === 'dd') && CUT.test(classes))
        found.push({ line: node.loc.start.line, tag: node.tag })
      if (FACT.test(node.tag)) inFact = true
    }
    for (const child of node.children ?? []) visit(child, inFact)
  }
  visit(descriptor.template.ast, false)
  return found
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === 'node_modules' || name === 'dist' || path === DERIVED) return []
    if (statSync(path).isDirectory()) return walk(path)
    return name.endsWith('.vue') ? [path] : []
  })

test('the value of a fact shows in full, never cut with an ellipsis', () => {
  const found = DIRS.flatMap(walk).flatMap((file) =>
    cutFacts(readFileSync(file, 'utf8')).map(
      ({ line, tag }) => `${relative(REPO, file)}:${line} <${tag}>`
    )
  )
  assert.deepEqual(
    found,
    [],
    `Drop truncate and line-clamp from the value of a fact: a long name wraps, a long text takes the Item's expandable prop, a key takes CopyText:\n${found.join('\n')}`
  )
})

test('the check fires on a cut value and stays silent on a whole one', () => {
  const count = (template) => cutFacts(`<template>${template}</template>`).length
  assert.equal(
    count(
      '<KeyValueList.Item label="Email"><span class="truncate">{{ a }}</span></KeyValueList.Item>'
    ),
    1
  )
  assert.equal(
    count('<SummaryFact><bdi class="min-w-0 line-clamp-2">{{ a }}</bdi></SummaryFact>'),
    1
  )
  assert.equal(count('<dl><dd class="min-w-0 truncate">{{ a }}</dd></dl>'), 1)
  assert.equal(
    count('<KeyValueList.Item label="Email"><span>{{ a }}</span></KeyValueList.Item>'),
    0
  )
  assert.equal(count('<span class="truncate">{{ a }}</span>'), 0)
  assert.equal(count('<dd class="line-clamp-none">{{ a }}</dd>'), 0)
})
