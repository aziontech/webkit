import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { RuleTester } from 'eslint'
import * as vueParser from 'vue-eslint-parser'
import tsParser from '@typescript-eslint/parser'

const load = async (name) => (await import(`../../src/eslint-plugin/rules/${name}.js`)).default

const vue = new RuleTester({
  languageOptions: {
    parser: vueParser,
    parserOptions: { parser: tsParser },
    ecmaVersion: 2022,
    sourceType: 'module'
  }
})

const ts = new RuleTester({
  languageOptions: { parser: tsParser, ecmaVersion: 2022, sourceType: 'module' }
})

const sfc = (imports, template, script = '') =>
  `<script setup lang="ts">\n${imports.map((i) => `import ${i[0]} from '@aziontech/ui/${i[1]}'`).join('\n')}\n${script}\n</script>\n<template>${template}</template>\n`

test('no-schema-form-page', async () => {
  const form = ['SchemaForm', 'schema-form']
  const bar = ['SaveBar', 'save-bar']
  vue.run('no-schema-form-page', await load('no-schema-form-page'), {
    valid: [
      { code: sfc([form], '<SchemaForm :schema="s" />'), filename: '/app/src/components/args.vue' },
      { code: sfc([bar], '<div><SaveBar /></div>'), filename: '/app/src/pages/settings.vue' }
    ],
    invalid: [
      {
        code: sfc([form], '<SchemaForm :schema="s" />'),
        filename: '/app/src/pages/workloads/new.vue',
        errors: [{ messageId: 'page' }]
      },
      {
        code: sfc([form, bar], '<div><SchemaForm :schema="s" /><SaveBar /></div>'),
        filename: '/app/src/components/settings.vue',
        errors: [{ messageId: 'page' }]
      }
    ]
  })
})

test('no-tabs-in-page-header', async () => {
  const header = ['PageHeader', 'page-header']
  const tabs = ['PageTabs', 'page-tabs']
  vue.run('no-tabs-in-page-header', await load('no-tabs-in-page-header'), {
    valid: [
      {
        code: sfc(
          [header, tabs],
          '<div><PageHeader title="Workload" /><PageTabs :items="t" /></div>'
        )
      }
    ],
    invalid: [
      {
        code: sfc(
          [header, tabs],
          '<PageHeader title="Workload"><template #tabs><PageTabs :items="t" /></template></PageHeader>'
        ),
        errors: [{ messageId: 'nested' }]
      }
    ]
  })
})

test('no-case-in-label', async () => {
  vue.run('no-case-in-label', await load('no-case-in-label'), {
    valid: [
      { code: sfc([], '<Button :label="resource.noun.create" />') },
      { code: sfc([], '<Input :model-value="name.toLowerCase()" />') }
    ],
    invalid: [
      {
        code: sfc([], '<Button :label="`Create ${noun.toLowerCase()}`" />'),
        errors: [{ messageId: 'caseCall' }]
      },
      {
        code: sfc([], '<EmptyState :title="plural.toUpperCase()" />'),
        errors: [{ messageId: 'caseCall' }]
      }
    ]
  })
})

test('no-case-in-label in script sentences', async () => {
  const rule = await load('no-case-in-label')
  ts.run('no-case-in-label', rule, {
    valid: [
      { code: 'const note = copy.stagedOn(value, target.noun)' },
      { code: 'const key = `${name.toLowerCase()}-${id}`' },
      { code: 'const path = `/app/${slug.toLowerCase()}/edit`' },
      { code: 'const hit = rows.filter((row) => row.name.toLowerCase().includes(query))' },
      { code: 'const id = slugify(title.toLowerCase())' }
    ],
    invalid: [
      {
        code: 'const note = copy.opensCreateFlow(target.kind.toLowerCase())',
        errors: [{ messageId: 'sentenceCall' }]
      },
      {
        code: 'const message = `Deploy to the ${row.environment.toLowerCase()} environment.`',
        errors: [{ messageId: 'sentenceCall' }]
      },
      {
        code: 'const text = props.labels.filterBy(title.toLocaleLowerCase())',
        errors: [{ messageId: 'sentenceCall' }]
      }
    ]
  })
  vue.run('no-case-in-label', rule, {
    valid: [{ code: sfc([], '<p>{{ note }}</p>', 'const note = copy.stagedOn(v, t.noun)') }],
    invalid: [
      {
        code: sfc(
          [],
          '<p>{{ note }}</p>',
          'const note = `Opens a new ${kind.toLowerCase()} flow.`'
        ),
        errors: [{ messageId: 'sentenceCall' }]
      }
    ]
  })
})

test('require-tag-severity', async () => {
  const tag = ['Tag', 'tag']
  vue.run('require-tag-severity', await load('require-tag-severity'), {
    valid: [
      { code: sfc([tag], '<Table.Cell><Tag label="Active" severity="success" /></Table.Cell>') },
      { code: sfc([tag], '<Table.Cell><Tag label="Active" :severity="map[s]" /></Table.Cell>') },
      { code: sfc([tag], '<Card><Tag label="Beta" /></Card>') }
    ],
    invalid: [
      {
        code: sfc([tag], '<Table.Cell><Tag :label="status" /></Table.Cell>'),
        errors: [{ messageId: 'severity' }]
      },
      {
        code: sfc(
          [tag],
          '<DataTable><template #cell-status="{ row }"><Tag :label="row.status" /></template></DataTable>'
        ),
        errors: [{ messageId: 'severity' }]
      },
      {
        code: sfc([tag], '<table><tr><td><Tag label="x" /></td></tr></table>'),
        errors: [{ messageId: 'severity' }]
      }
    ]
  })
})

test('require-confirm-destructive', async () => {
  const rule = await load('require-confirm-destructive')
  const file = '/app/src/pages/workloads.vue'
  vue.run('require-confirm-destructive', rule, {
    valid: [
      {
        code: sfc([['ConfirmDialog', 'confirm-dialog']], '<div />', 'function onDelete() {}'),
        filename: file
      },
      { code: sfc([], '<div />', 'const onSave = () => {}\nconst deleted = 1'), filename: file },
      {
        code: sfc(
          [],
          '<div />',
          "import DeleteDialog from '../blocks/delete-dialog.vue'\nfunction onDelete() {}"
        ),
        filename: file
      },
      { code: 'export function deleteWorkload() {}\n', filename: '/app/src/api/workloads.ts' }
    ],
    invalid: [
      {
        code: sfc([], '<div />', 'function onDelete() {}'),
        filename: file,
        errors: [{ messageId: 'confirm' }]
      },
      {
        code: sfc([], '<div />', 'const revertVersion = async () => {}'),
        filename: file,
        errors: [{ messageId: 'confirm' }]
      }
    ]
  })
})

test('require-confirm-destructive passes a handler that relays a child confirmation', async () => {
  const rule = await load('require-confirm-destructive')
  const root = mkdtempSync(join(tmpdir(), 'confirm-relay-'))
  process.on('exit', () => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'parts'))
  writeFileSync(
    join(root, 'parts', 'team-page.vue'),
    "<script setup>\nimport Body from './team-body.vue'\n</script>\n"
  )
  writeFileSync(
    join(root, 'parts', 'team-body.vue'),
    "<script setup>\nimport ConfirmDialog from '@aziontech/ui/confirm-dialog'\n</script>\n"
  )
  writeFileSync(join(root, 'parts', 'team-list.vue'), '<script setup>\n</script>\n')
  const file = join(root, 'edit-team.vue')
  const relay = (part, binding) =>
    sfc(
      [],
      `<${part} ${binding} />`,
      `import ${part} from './parts/${part === 'TeamPage' ? 'team-page' : 'team-list'}.vue'\nconst onDelete = () => {}`
    )
  vue.run('require-confirm-destructive', rule, {
    valid: [
      { code: relay('TeamPage', '@delete="onDelete"'), filename: file },
      { code: relay('TeamPage', 'v-on:delete="onDelete"'), filename: file }
    ],
    invalid: [
      {
        code: relay('TeamList', '@delete="onDelete"'),
        filename: file,
        errors: [{ messageId: 'confirm' }]
      },
      {
        code: relay('TeamPage', '@delete="() => onDelete()"'),
        filename: file,
        errors: [{ messageId: 'confirm' }]
      }
    ]
  })
})
