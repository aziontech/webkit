import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

export const MIN_VARIANTS = 3
export const MAX_VARIANTS = 10
export const MAX_SUMMARY = 320
export const MAX_VARIANT_SUMMARY = 240

/** @type {Record<string, string>} */
export const VARIANT_EXCEPTIONS = {
  'detail/detail-get-started':
    'Two static paths to a first deployment: it makes no request, so it has no other state.',
  'detail/detail-resource':
    'One page draws a resource, a service, a policy and an application, each with its own states.',
  'auth/auth-sign-in':
    'Nine screens in one block (sign-in, sign-up, codes, device, OAuth), each with its own outcomes.',
  'page/page-blog': 'A static site page: the newsletter form states belong to newsletter-section.',
  'page/page-home': 'A static site page: the newsletter form states belong to newsletter-section.',
  'page/page-pricing': 'A static site page: it makes no request.',
  'page/page-product': 'A static site page: it makes no request.',
  'shell/shell-site': 'The static frame around a site page.',
  'state/state-create-unavailable': 'Two real states, the default included.',
  'top-bar/top-bar-auth': 'A static bar: a mark and one link.',
  'top-bar/top-bar-creation': 'Three real states, the default included.'
}

const SAMPLE_IMPORT =
  /^\s*import\s+(?!type\b)([\s\S]*?)\s+from\s+['"](\.[^'"]*\/sample[\w-]*)(?:\.ts)?['"]|import\(\s*['"](\.[^'"]*\/sample[\w-]*)/gm

/**
 * @param {string} source
 * @returns {string[]}
 */
export function sampleImports(source) {
  return [...source.matchAll(SAMPLE_IMPORT)].flatMap((match) => {
    const names = match[1] ?? ''
    const values = names
      .replace(/[{}]/g, '')
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name && !name.startsWith('type '))
    return match[3] || values.length ? [match[2] ?? match[3] ?? ''] : []
  })
}

/**
 * @param {string} dir
 * @returns {string[]}
 */
function runtimeFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === 'variants' ? [] : runtimeFiles(path)
    return /\.(?:vue|ts)$/.test(entry.name) && !/^sample/.test(entry.name) ? [path] : []
  })
}

/**
 * @param {string} id
 * @param {{ summary?: string, variants?: { name: string, summary?: string }[] }} block
 * @param {Record<string, string>} [exceptions]
 * @returns {string[]}
 */
export function checkBlockShape(id, block, exceptions = VARIANT_EXCEPTIONS) {
  const count = block.variants?.length ?? 0
  const outside = count < MIN_VARIANTS || count > MAX_VARIANTS
  const errors = []
  if (outside && !exceptions[id])
    errors.push(
      `${id}: ${count} variants. A block shows ${MIN_VARIANTS} to ${MAX_VARIANTS} real states; a block with none to show, or more distinct ones, is listed with its reason in VARIANT_EXCEPTIONS (scripts/lib/block-standard.mjs)`
    )
  if (!outside && exceptions[id])
    errors.push(`${id}: ${count} variants, so remove it from VARIANT_EXCEPTIONS`)
  const summary = block.summary?.length ?? 0
  if (!summary || summary > MAX_SUMMARY)
    errors.push(
      `${id}: the summary in block.json is ${summary} characters, limit ${MAX_SUMMARY}. Say what the screen is and when to use it; the detail goes in guidelines.md`
    )
  for (const variant of block.variants ?? []) {
    const length = variant.summary?.length ?? 0
    if (!length || length > MAX_VARIANT_SUMMARY || variant.summary?.includes('\n'))
      errors.push(
        `${id}: variant ${variant.name} needs a one-line summary of at most ${MAX_VARIANT_SUMMARY} characters that says when to use it (now ${length})`
      )
  }
  return errors
}

/**
 * @param {Record<string, { summary?: string, variants?: { name: string, summary?: string }[] }>} blocks
 * @param {string} blocksDir
 * @returns {string[]}
 */
export function checkBlockStandard(blocks, blocksDir) {
  return Object.entries(blocks).flatMap(([id, block]) => {
    const dir = resolve(blocksDir, id)
    const samples = existsSync(dir)
      ? runtimeFiles(dir).flatMap((file) =>
          sampleImports(readFileSync(file, 'utf8')).map(
            (path) =>
              `${id}: ${relative(dir, file)} imports ${path}. Only variants/ and sample files read sample records: a data prop left out shows the empty state (contributing/rules/blocks.md, The data contract)`
          )
        )
      : []
    return [...checkBlockShape(id, block), ...samples]
  })
}
