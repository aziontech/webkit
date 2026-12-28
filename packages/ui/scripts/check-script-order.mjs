#!/usr/bin/env node

import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { orderScript, scriptOrderFindings } from './lib/script-order.mjs'

const LABELS = {
  imports: 'an import',
  defineOptions: 'defineOptions',
  types: 'a type',
  props: 'defineProps',
  emits: 'defineEmits',
  models: 'defineModel',
  slots: 'defineSlots',
  body: 'a declaration or statement',
  expose: 'defineExpose'
}

const rootFlag = process.argv.indexOf('--root')
const ROOT =
  rootFlag < 0
    ? resolve(dirname(fileURLToPath(import.meta.url)), '..')
    : resolve(process.argv[rootFlag + 1])
const FIX = process.argv.includes('--fix')

const files = globSync('src/components/**/*.vue', { cwd: ROOT }).sort()
const problems = []

for (const file of files) {
  const path = resolve(ROOT, file)
  const source = readFileSync(path, 'utf8')
  const next = FIX ? orderScript(source) : source
  if (next !== source) {
    writeFileSync(path, next)
    console.log(`ordered ${file}`)
  }
  for (const { line, section, after } of scriptOrderFindings(next)) {
    problems.push(`${file}:${line}: ${LABELS[section]} comes after ${LABELS[after]}`)
  }
}

if (problems.length) {
  console.error(`✖ ${problems.length} <script setup> statement(s) out of order:\n`)
  for (const problem of problems) console.error(`  ${problem}`)
  console.error(
    '\nOrder: imports, defineOptions, types, props, emits, models, slots, the rest, defineExpose last; a ' +
      'generic component that exports a type puts its types before defineOptions ' +
      '(contributing/rules/component-structure.md). Run node packages/ui/scripts/check-script-order.mjs --fix.'
  )
  process.exit(1)
}

console.log(`✓ <script setup> order holds in ${files.length} component files`)
