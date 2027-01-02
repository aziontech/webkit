import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import tsParser from '@typescript-eslint/parser'
import { RuleTester } from 'eslint'
import * as vueParser from 'vue-eslint-parser'

import rule, { isCopyName } from '../../scripts/eslint/no-literal-block-copy.js'

const tester = new RuleTester({
  languageOptions: {
    parser: vueParser,
    parserOptions: { parser: tsParser },
    ecmaVersion: 2022,
    sourceType: 'module'
  }
})

const sfc = (template, script = '') =>
  `<script setup lang="ts">\n${script}\n</script>\n<template>${template}</template>\n`

const error = { messageId: 'literalCopy' }

test('no-literal-copy', () => {
  tester.run('no-literal-copy', rule, {
    valid: [
      { code: sfc('<h2>{{ copy.title }}</h2>') },
      { code: sfc('<Button :label="copy.add" :aria-label="copy.addName(name)" />') },
      { code: sfc('<span>· / — 42 %</span>') },
      { code: sfc('<code>pnpm install</code><Kbd>Enter</Kbd>') },
      { code: sfc('<Tag severity="danger" variant="outline" icon="az az-x" data-testid="x" />') },
      { code: sfc('<Input type="email" autocomplete="email" />') },
      { code: sfc('<span>{{ formatDate(value, "short") }}</span>') },
      { code: sfc('', "const columns = [{ accessorKey: 'name', header: copy.value.name }]") },
      { code: sfc('', "const option = { value: 'prod', icon: 'az az-globe' }") }
    ],
    invalid: [
      { code: sfc('<h2>Domains</h2>'), errors: [error] },
      { code: sfc('<Button label="Add domain" />'), errors: [error] },
      { code: sfc('<IconButton aria-label="Remove" />'), errors: [error] },
      { code: sfc('<EmptyState empty-title="No domains" />'), errors: [error] },
      { code: sfc(`<Button :label="open ? 'Close' : copy.open" />`), errors: [error] },
      { code: sfc('<p>{{ `${count} domains` }}</p>'), errors: [error] },
      { code: sfc(`<p>{{ failed ? 'Failed' : '' }}</p>`), errors: [error] },
      {
        code: sfc('', "const columns = [{ accessorKey: 'name', header: 'Name' }]"),
        errors: [error]
      },
      { code: sfc('', "const items = [{ value: 'prod', label: 'Production' }]"), errors: [error] },
      { code: sfc('', 'const toast = { title: `Deleted ${name}` }'), errors: [error] }
    ]
  })
})

test('copy names cover the label, title and text props and skip data attributes', () => {
  for (const name of ['label', 'aria-label', 'emptyTitle', 'action-label', 'noMatch', 'header'])
    assert.equal(isCopyName(name), true, name)
  for (const name of ['data-title', 'variant', 'severity', 'accessorKey', 'icon', 'value'])
    assert.equal(isCopyName(name), false, name)
})

test('the baseline only lists blocks that exist and is sorted', () => {
  const baseline = JSON.parse(
    readFileSync(new URL('../../scripts/block-copy-baseline.json', import.meta.url), 'utf-8')
  )
  assert.deepEqual(baseline, [...baseline].sort())
  for (const id of baseline)
    assert.ok(readFileSync(new URL(`../../blocks/${id}/block.json`, import.meta.url), 'utf-8'), id)
})

test('every content exemption names a block file that exists and gives its reason', () => {
  const content = JSON.parse(
    readFileSync(new URL('../../scripts/block-copy-content.json', import.meta.url), 'utf-8')
  )
  for (const [path, reason] of Object.entries(content)) {
    assert.ok(readFileSync(new URL(`../../blocks/${path}`, import.meta.url), 'utf-8'), path)
    assert.ok(reason.length > 20, path)
  }
})
