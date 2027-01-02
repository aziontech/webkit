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
  join(REPO, 'apps/docs/src')
]
const WORDS_ONLY = /^(?:copy\.\w+|t\('[^']*'\)|' ')$/

const propOf = (node, name) =>
  node.props.find(
    (prop) =>
      (prop.type === 6 && prop.name === name) || (prop.type === 7 && prop.arg?.content === name)
  )

export function looseValues(source) {
  const { descriptor } = parse(source)
  if (!descriptor.template?.ast) return []
  const constants = new Map(
    [
      ...(descriptor.scriptSetup?.content ?? '').matchAll(
        /const (\w+) =\s*((?:\s*(?:'[^']*'|"[^"]*"|`[^`]*`)\s*\+?)+)/g
      )
    ].map((match) => [match[1], match[2]])
  )
  const classOf = (node) => {
    const fixed = node.props.find((prop) => prop.type === 6 && prop.name === 'class')
    const bound = node.props.find((prop) => prop.type === 7 && prop.arg?.content === 'class')
    const expression = bound?.exp?.content ?? ''
    const named = [...constants]
      .filter(([name]) => new RegExp(`\\b${name}\\b`).test(expression))
      .map(([, value]) => value)
    return [fixed?.value?.content ?? '', expression, ...named].join(' ')
  }
  const found = []
  const visit = (node, tabular, isolated) => {
    if (node.type === 1) {
      const classes = classOf(node)
      if (/^[A-Z]/.test(node.tag)) tabular = false
      if (/\btabular-nums\b/.test(classes)) tabular = true
      if (
        node.tag === 'bdi' ||
        node.tag === 'svg' ||
        propOf(node, 'dir') ||
        /\bsr-only\b/.test(classes)
      )
        isolated = true
    }
    if (node.type === 5 && tabular && !isolated && !WORDS_ONLY.test(node.content.content))
      found.push({ line: node.loc.start.line, value: node.content.content })
    for (const child of node.children ?? []) visit(child, tabular, isolated)
  }
  visit(descriptor.template.ast, false, false)
  return found
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === 'node_modules' || name === 'dist') return []
    if (statSync(path).isDirectory()) return walk(path)
    return name.endsWith('.vue') ? [path] : []
  })

test('a value set in tabular figures is isolated, so its sign, unit and dash keep their place in right-to-left', () => {
  const found = DIRS.flatMap(walk).flatMap((file) =>
    looseValues(readFileSync(file, 'utf8')).map(
      ({ line, value }) => `${relative(REPO, file)}:${line} {{ ${value} }}`
    )
  )
  assert.deepEqual(
    found,
    [],
    `Wrap the value, its sign and its unit in <bdi>: right-to-left text otherwise shows "50–70%" as "70%–50" and "110 GB" as "GB 110":\n${found.join('\n')}`
  )
})

test('the check fires on a loose value and stays silent on an isolated one', () => {
  const count = (template) => looseValues(`<template>${template}</template>`).length
  assert.equal(count('<span class="tabular-nums">{{ share }}%</span>'), 1)
  assert.equal(count('<p class="tabular-nums"><b>{{ size }}</b></p>'), 1)
  assert.equal(count('<span class="tabular-nums"><bdi>{{ share }}%</bdi></span>'), 0)
  assert.equal(count('<span class="tabular-nums" dir="ltr">{{ time }}</span>'), 0)
  assert.equal(count('<span class="tabular-nums">{{ copy.none }}</span>'), 0)
  assert.equal(count('<span>{{ name }}</span>'), 0)
  assert.equal(
    looseValues(
      `<script setup>\nconst VALUE_CLASS = 'text-body-sm tabular-nums'\n</script>\n<template><span :class="VALUE_CLASS">{{ share }}</span></template>`
    ).length,
    1
  )
})
