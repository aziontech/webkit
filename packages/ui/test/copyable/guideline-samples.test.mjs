// The go-live samples of every block's guidelines.md are code an agent pastes into an app. Each
// `vue` sample is type-checked with vue-tsc in a strict create-vue app, beside the block files
// `azion-ui add` copies, with unknown props and events reported: a renamed prop, a missing import
// or a name the sample never declares fails here. The app's own modules come from `@/…`; a sample
// with no script is a fragment, so its components resolve by name and its other names are the page's.

import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { readBlocks } from '../../scripts/lib/blocks.mjs'
import { targetPaths } from '../../src/cli/blocks/targets.js'
import { CONSUMER_COMPILER_OPTIONS, CONSUMER_ENV_FILES, ensureThemeTypes } from './consumer-app.mjs'

const PKG_DIR = fileURLToPath(new URL('../..', import.meta.url))
const vueTscRequire = createRequire(createRequire(import.meta.url).resolve('vue-tsc/package.json'))
const BLOCKS_DIR = join(PKG_DIR, 'blocks')
const FENCE = /^```vue[^\n]*\n([\s\S]*?)^```[ \t]*$/gm
const RELATIVE_IMPORT = /(from\s+|import\s+)(['"])(\.{1,2}\/[^'"]+)\2/g
const TAG = /<([A-Z][A-Za-z0-9]*)[\s/>.]/g

const PAGE_NAME =
  /^TS(2339|2551): Property '[a-z]\w*' does not exist on type 'ComponentPublicInstance/

const APP_MODULES = `declare module '@/*'
declare module '@tanstack/ai-vue' {
  import type { Ref } from 'vue'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
  export function useChat(options: object): { messages: Ref<AiChatMessage[]>; [key: string]: any }
  export function fetchServerSentEvents(url: string): object
}
`

const pascal = (name) =>
  name.replace(/(^|-)([a-z0-9])/g, (_, _dash, letter) => letter.toUpperCase())
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

export function samplesOf(markdown) {
  return [...String(markdown).matchAll(FENCE)].map((m) => ({
    line: markdown.slice(0, m.index).split('\n').length + 1,
    code: m[1]
  }))
}

export function copiedFiles(id, block) {
  const meta = { ...block, files: Object.keys(block.files ?? {}) }
  const paths = targetPaths(PKG_DIR, { id, meta }, 'src')
  const copies = [
    [paths.primary, basename(block.source)],
    ...paths.extras.map(({ path, file }) => [path, file])
  ]
  return new Map(
    copies.map(([path, file]) => [
      path.replace(/^src\//, '').replace(/\.ts$/, ''),
      join(BLOCKS_DIR, id, file)
    ])
  )
}

function fragmentImports(code, files) {
  const own = new Map(
    [...files].flatMap(([path, file]) =>
      [path, file].map((name) => [pascal(basename(name, '.vue')), file])
    )
  )
  return [...new Set([...code.matchAll(TAG)].map((m) => m[1]))].map((name) => {
    if (name === 'RouterView') return `import { RouterView } from 'vue-router'`
    return `import ${name} from '${own.get(name) ?? `@aziontech/ui/${kebab(name)}`}'`
  })
}

export const isFragment = (code) => !/<script\b/.test(code)

export function asConsumerSfc(sample, files) {
  const unknown = []
  let code = sample.code
  if (isFragment(code)) {
    const template = /^\s*<template>/.test(code) ? code : `<template>\n${code}</template>\n`
    code = `<script setup lang="ts">\n${fragmentImports(code, files).join('\n')}\n</script>\n${template}`
  }
  code = code.replace(RELATIVE_IMPORT, (_, keyword, quote, path) => {
    const target = files.get(path.replace(/^\.\//, ''))
    if (!target) unknown.push(path)
    return `${keyword}${quote}${target?.replace(/\.ts$/, '') ?? path}${quote}`
  })
  return { code, unknown }
}

// One program over the samples, asked only for the samples' own errors: the block files they
// import are type-checked by typescript.test.mjs.
function sampleErrors(dir, files) {
  ensureThemeTypes()
  const ts = vueTscRequire('typescript')
  const { createParsedCommandLine, createVueLanguagePlugin } = vueTscRequire('@vue/language-core')
  const { proxyCreateProgram } = vueTscRequire('@volar/typescript')
  const tsconfig = join(dir, 'tsconfig.json')
  writeFileSync(
    tsconfig,
    JSON.stringify({
      compilerOptions: CONSUMER_COMPILER_OPTIONS,
      vueCompilerOptions: {
        checkUnknownProps: true,
        checkUnknownEvents: true,
        checkUnknownComponents: true,
        dataAttributes: ['data-*']
      },
      files: [...CONSUMER_ENV_FILES, ...files]
    })
  )
  const { options, fileNames, vueOptions } = createParsedCommandLine(ts, ts.sys, tsconfig)
  const createProgram = proxyCreateProgram(ts, ts.createProgram, (proxied, { options }) => ({
    languagePlugins: [createVueLanguagePlugin(proxied, options, vueOptions, (id) => id)]
  }))
  const program = createProgram({
    rootNames: fileNames,
    options: { ...options, allowNonTsExtensions: true },
    host: ts.createCompilerHost(options)
  })
  return files
    .filter((file) => file.endsWith('.vue'))
    .flatMap((file) => {
      const source = program.getSourceFile(file)
      return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]
    })
    .map((d) => ({
      file: basename(d.file.fileName),
      line: d.file.getLineAndCharacterOfPosition(d.start).line + 1,
      message: `TS${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`
    }))
}

test('every go-live sample in the block guidelines type-checks in a strict consumer app', () => {
  const cache = join(PKG_DIR, 'node_modules/.cache')
  mkdirSync(cache, { recursive: true })
  const dir = mkdtempSync(join(cache, 'guideline-samples-'))
  const errors = []
  const where = new Map()
  try {
    const shims = join(dir, 'app-modules.d.ts')
    writeFileSync(shims, APP_MODULES)
    const blocks = Object.entries(readBlocks(PKG_DIR))
    const pages = blocks.map(([id, block]) => {
      const file = basename(block.source)
      return [file, join(BLOCKS_DIR, id, file)]
    })
    for (const [id, block] of blocks) {
      const files = new Map([...pages, ...copiedFiles(id, block)])
      for (const [index, sample] of samplesOf(block.guidelines).entries()) {
        const { code, unknown } = asConsumerSfc(sample, files)
        const at = `blocks/${id}/guidelines.md:${sample.line}`
        for (const path of unknown)
          errors.push(`${at} imports ${path}, which azion-ui add does not write`)
        const file = `${id.replaceAll('/', '--')}--${index}.vue`
        where.set(file, { at, sample })
        writeFileSync(join(dir, file), code)
      }
    }
    assert.ok(where.size > 60, `expected the go-live samples, found ${where.size}`)
    const typeErrors = sampleErrors(dir, [
      shims,
      ...[...where.keys()].map((file) => join(dir, file))
    ])
    for (const { file, line, message } of typeErrors) {
      const { at, sample } = where.get(file)
      if (isFragment(sample.code) && PAGE_NAME.test(message)) continue
      errors.push(`${at} (sample line ${line}) ${message}`)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
  assert.deepEqual(errors, [], `${errors.length} error(s):\n${errors.join('\n')}`)
})
