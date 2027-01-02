import test from 'node:test'
import { RuleTester } from 'eslint'
import * as vueParser from 'vue-eslint-parser'
import tsParser from '@typescript-eslint/parser'

const rule = (await import('../../src/eslint-plugin/rules/consistent-box-scale.js')).default

const vue = new RuleTester({
  languageOptions: {
    parser: vueParser,
    parserOptions: { parser: tsParser },
    ecmaVersion: 2022,
    sourceType: 'module'
  }
})

const template = (classes, tag = 'div') => ({
  code: `<template><${tag} class="${classes}" /></template>`,
  filename: 'a.vue'
})
const script = (classes) => ({
  code: `<script setup>\nconst A = '${classes}'\n</script>\n<template><div :class="A" /></template>`,
  filename: 'b.vue'
})
const height = (...utilities) =>
  utilities.map((utility) => ({ messageId: 'height', data: { utility } }))

test('consistent-box-scale', () => {
  vue.run('consistent-box-scale', rule, {
    valid: [
      template('bar-md flex items-center border-b border-(--border-muted)'),
      template('flex min-h-(--height-row-md) items-center'),
      template('h-8 w-auto object-contain', 'img'),
      template('h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)'),
      template('min-h-96 w-full'),
      template('rounded-(--shape-card) border border-(--border-default)'),
      script('data-[size=medium]:h-(--height-control-md)')
    ],
    invalid: [
      { ...template('flex min-h-12 items-center'), errors: height('min-h-12') },
      {
        ...template('flex h-8 items-center pointer-coarse:min-h-11'),
        errors: height('h-8', 'pointer-coarse:min-h-11')
      },
      { ...template('min-h-(--size-14)'), errors: height('min-h-(--size-14)') },
      { ...template('inline-flex h-[36px] items-center'), errors: height('h-[36px]') },
      { ...script('data-[size=medium]:h-8'), errors: height('data-[size=medium]:h-8') },
      {
        ...template('rounded-(--shape-card) border border-(--border-muted)'),
        errors: [{ messageId: 'border', data: { utility: 'border-(--border-muted)' } }]
      },
      {
        ...template('rounded-(--shape-card) border border-(--border-mark)'),
        errors: [{ messageId: 'border', data: { utility: 'border-(--border-mark)' } }]
      }
    ]
  })
})
