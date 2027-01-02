#!/usr/bin/env node

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { format } from 'oxfmt'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const PKG = resolve(SCRIPT_DIR, '..')
export const MESSAGES_DIR = join(PKG, 'messages')
export const SOURCE_LOCALE = 'en'
export const LOCALES = ['en', 'pt-BR', 'es']
const OUT_DIR = join(PKG, 'src/locales')
const FORMAT_CONFIG = join(PKG, '../../.oxfmtrc.json')
const FILE_ONLY_KEYS = new Set(['$schema', 'ignorePatterns', 'overrides'])

const exportName = (catalog, locale) =>
  `${catalog.replace(/-(\w)/g, (_, c) => c.toUpperCase())}${locale.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())}`

export function catalogNames() {
  return readdirSync(join(MESSAGES_DIR, SOURCE_LOCALE))
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''))
    .sort()
}

export function readCatalog(catalog, locale) {
  return JSON.parse(readFileSync(join(MESSAGES_DIR, locale, `${catalog}.json`), 'utf8'))
}

export function groupMessages(flat) {
  const groups = {}
  for (const [id, message] of Object.entries(flat)) {
    const [group, key, ...rest] = id.split('.')
    if (!group || !key || rest.length) throw new Error(`message id "${id}" is not <group>.<key>`)
    groups[group] ??= {}
    groups[group][key] = message
  }
  return groups
}

const LONG_STRING = 150

const stringLiteral = (text) => {
  if (JSON.stringify(text).length <= LONG_STRING) return JSON.stringify(text)
  const parts = []
  let part = ''
  for (const word of text.split(/(?<= )/)) {
    if (part && JSON.stringify(part + word).length > LONG_STRING / 2) {
      parts.push(part)
      part = ''
    }
    part += word
  }
  parts.push(part)
  return parts.map((piece) => JSON.stringify(piece)).join(' +\n')
}

const literal = (value) =>
  typeof value === 'string'
    ? stringLiteral(value)
    : `{\n${Object.entries(value)
        .map(([key, entry]) => `${JSON.stringify(key)}: ${literal(entry)}`)
        .join(',\n')}\n}`

function moduleSource(catalog, locale, groups) {
  if (locale === SOURCE_LOCALE) {
    return Object.entries(groups)
      .map(([group, messages]) => `export const ${group} = ${literal(messages)} as const\n`)
      .join('\n')
  }
  const names = Object.keys(groups)
    .map((g) => `'${g}'`)
    .join(' | ')
  return (
    `import type { Messages } from '../../i18n/types'\n\n` +
    `export const ${exportName(catalog, locale)}: Required<Pick<Messages, ${names}>> = ${literal(groups)}\n`
  )
}

export async function renderModules() {
  const config = Object.fromEntries(
    Object.entries(JSON.parse(readFileSync(FORMAT_CONFIG, 'utf8'))).filter(
      ([key]) => !FILE_ONLY_KEYS.has(key)
    )
  )
  const files = []
  for (const catalog of catalogNames()) {
    for (const locale of LOCALES) {
      const path = join(OUT_DIR, catalog, `${locale}.ts`)
      const source = moduleSource(catalog, locale, groupMessages(readCatalog(catalog, locale)))
      const { code, errors } = await format(path, source, config)
      if (errors.length) throw new Error(`oxfmt could not format ${path}: ${errors[0].message}`)
      files.push({ path, content: code })
    }
  }
  return files
}

async function main(args) {
  const check = args.includes('--check')
  const stale = []
  for (const { path, content } of await renderModules()) {
    let current = null
    try {
      current = readFileSync(path, 'utf8')
    } catch {
      current = null
    }
    if (current === content) continue
    if (check) stale.push(path)
    else {
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, content)
      console.log(`wrote ${path.slice(PKG.length + 1)}`)
    }
  }
  if (stale.length) {
    console.error(
      `✖ ${stale.length} generated catalog module(s) differ from messages/*.json:\n` +
        stale.map((p) => `  ${p.slice(PKG.length + 1)}`).join('\n') +
        '\nRun `pnpm --filter @aziontech/ui build:messages`.'
    )
    return 1
  }
  if (check) console.log('✓ build-messages: the catalog modules match messages/*.json')
  return 0
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exit(await main(process.argv.slice(2)))
}
