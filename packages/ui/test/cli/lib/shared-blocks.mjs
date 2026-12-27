import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { dirname, join } from 'node:path'

import { makeProject, PKG_ROOT } from './cli-project.mjs'

const page = (...imports) =>
  `<script setup lang="ts">\n${imports.join('\n')}\n</script>\n\n<template>\n  <div />\n</template>\n`

const meta = (name, files, variants = []) =>
  JSON.stringify({ name, primary: { name, file: `${name}.vue` }, files, variants })

export const SHARED = ['view-owner-facts.vue', 'view-owner.format.ts', 'view-owner.sample.ts']

const FILES = {
  'view/view-owner/block.json': meta('view-owner', [
    './parts/facts.vue',
    './lib/format.ts',
    './sample.ts'
  ]),
  'view/view-owner/view-owner.vue': page(
    "import Facts from './parts/facts.vue'",
    "import { records } from './sample'",
    'export type Thing = { label: string }',
    'console.log(Facts, records)'
  ),
  'view/view-owner/parts/facts.vue': page(
    "import { format } from '../lib/format'",
    "console.log(format('a'))"
  ),
  'view/view-owner/lib/format.ts': 'export const format = (value: string) => value.trim()\n',
  'view/view-owner/sample.ts':
    "import { format } from './lib/format'\n\nexport const records = [format('a')]\n",
  ...Object.fromEntries(
    ['view-alpha', 'view-beta', 'view-gamma'].flatMap((name) => [
      [
        `view/${name}/block.json`,
        meta(name, ['./parts/bar.vue'], [{ name: 'Loading', file: './variants/loading.vue' }])
      ],
      [
        `view/${name}/${name}.vue`,
        page(
          "import { records } from '../view-owner/sample'",
          "import Bar from './parts/bar.vue'",
          'console.log(Bar, records)'
        )
      ],
      [
        `view/${name}/parts/bar.vue`,
        page("import Facts from '../../view-owner/parts/facts.vue'", 'console.log(Facts)')
      ],
      [
        `view/${name}/variants/loading.vue`,
        page(`import Page from '../${name}.vue'`, 'console.log(Page)')
      ]
    ])
  )
}

function write(root, files) {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
}

function linkShippedBlocks(ui) {
  const shipped = join(PKG_ROOT, 'blocks')
  for (const group of readdirSync(shipped, { withFileTypes: true })) {
    if (!group.isDirectory()) continue
    mkdirSync(join(ui, 'blocks', group.name), { recursive: true })
    for (const name of readdirSync(join(shipped, group.name))) {
      symlinkSync(join(shipped, group.name, name), join(ui, 'blocks', group.name, name))
    }
  }
}

export function installSharedBlocks(dir, { shipped = false } = {}) {
  const ui = join(dir, 'node_modules/@aziontech/ui')
  mkdirSync(ui, { recursive: true })
  for (const name of ['package.json', 'catalog.json']) cpSync(join(PKG_ROOT, name), join(ui, name))
  for (const name of ['src', 'catalog', 'rules', 'skills']) {
    if (existsSync(join(PKG_ROOT, name))) symlinkSync(join(PKG_ROOT, name), join(ui, name), 'dir')
  }
  if (shipped) {
    linkShippedBlocks(ui)
    symlinkSync(join(PKG_ROOT, '../theme'), join(ui, '../theme'), 'dir')
  }
  write(join(ui, 'blocks'), FILES)
  return ui
}

export function sharedProject(files = {}) {
  const dir = makeProject(files)
  return { dir, ui: installSharedBlocks(dir) }
}

export const shippedBlock = (path) => FILES[path]

export const manifestOf = (dir) =>
  JSON.parse(readFileSync(join(dir, 'azion-ui.blocks.json'), 'utf8'))
