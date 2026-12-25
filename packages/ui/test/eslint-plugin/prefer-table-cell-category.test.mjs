import test from 'node:test'
import { RuleTester } from 'eslint'
import * as vueParser from 'vue-eslint-parser'
import tsParser from '@typescript-eslint/parser'

const vue = new RuleTester({
  languageOptions: {
    parser: vueParser,
    parserOptions: { parser: tsParser },
    ecmaVersion: 2022,
    sourceType: 'module'
  }
})

const sfc = (template) =>
  `<script setup lang="ts">\nconst rows: { env: string; status: string }[] = []\nconst tone = (value: string) => (value === 'Failed' ? 'danger' : 'success')\n</script>\n<template>${template}</template>\n`

const table = (cell) =>
  sfc(
    `<DataTable :data="rows" :columns="[]"><template #cell-env="{ value }">${cell}</template></DataTable>`
  )

const rule = (await import('../../src/eslint-plugin/rules/prefer-table-cell-category.js')).default

test('prefer-table-cell-category', () => {
  vue.run('prefer-table-cell-category', rule, {
    valid: [
      { code: table('<TableCellCategory :label="value" />') },
      { code: table('<Tag :label="value" :severity="tone(value)" />') },
      { code: table('<TableCellStatus :label="value" :severity="tone(value)" />') },
      { code: sfc('<Tag label="Production" />') },
      { code: sfc('<Card><template #cell-env><Tag label="Production" /></template></Card>') },
      { code: table('<span>{{ value }}</span>') },
      {
        code: table(
          '<div class="flex"><span>{{ value }}</span><Tag v-if="value" label="Default" severity="neutral" /></div>'
        )
      },
      { code: table('{{ value }} <Tag label="Current" severity="info" />') },
      {
        code: sfc(
          '<DataTable :data="rows" :columns="[]"><template #toolbar><Tag label="Beta" /></template></DataTable>'
        )
      }
    ],
    invalid: [
      {
        code: table('<Tag :label="value" />'),
        errors: [
          { messageId: 'preferCategory', data: { slot: '#cell-env', severity: 'no severity' } }
        ]
      },
      {
        code: table('<Tag :label="value" severity="info" />'),
        errors: [
          {
            messageId: 'preferCategory',
            data: { slot: '#cell-env', severity: 'a constant severity' }
          }
        ]
      },
      {
        code: table(`<div class="flex"><Tag :label="value" :severity="'neutral'" /></div>`),
        errors: [{ messageId: 'preferCategory' }]
      },
      {
        code: sfc(
          '<data-table :data="rows" :columns="[]"><template v-slot:cell-region="{ value }"><Tag :label="value" /></template></data-table>'
        ),
        errors: [
          { messageId: 'preferCategory', data: { slot: '#cell-region', severity: 'no severity' } }
        ]
      }
    ]
  })
})
