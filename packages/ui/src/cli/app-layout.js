import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

export const NUXT_CONFIG_CANDIDATES = [
  'nuxt.config.ts',
  'nuxt.config.js',
  'nuxt.config.mjs',
  'nuxt.config.mts'
]

const SRC_DIR_LITERAL = /\bsrcDir\s*:\s*(['"`])([^'"`$\n]*)\1/

const isDir = (path) => {
  try {
    return statSync(path).isDirectory()
  } catch {
    return false
  }
}

const readText = (path) => {
  try {
    return readFileSync(path, 'utf8')
  } catch {
    return ''
  }
}

function normalizeSrcDir(raw) {
  const dir = String(raw)
    .trim()
    .replace(/\\/g, '/')
    .replace(/^(\.\/)+/, '')
    .replace(/\/+$/, '')
  return dir === '' || dir === '.' ? '.' : dir
}

function nuxtSrcDir(projectDir, config) {
  const literal = SRC_DIR_LITERAL.exec(readText(join(projectDir, config)))
  if (literal) {
    return { srcDir: normalizeSrcDir(literal[2]), srcReason: `srcDir in ${config}` }
  }
  if (isDir(join(projectDir, 'app'))) {
    return { srcDir: 'app', srcReason: 'the Nuxt 4 default (app/ exists)' }
  }
  return { srcDir: '.', srcReason: 'the Nuxt 3 default (the project root)' }
}

export function appLayout(projectDir) {
  const nuxtConfig = NUXT_CONFIG_CANDIDATES.find((c) => existsSync(join(projectDir, c))) ?? null
  if (!nuxtConfig) {
    return {
      framework: 'vite',
      nuxtConfig: null,
      srcDir: 'src',
      srcReason: 'the Vite default',
      fileRouted: false
    }
  }
  return { framework: 'nuxt', nuxtConfig, ...nuxtSrcDir(projectDir, nuxtConfig), fileRouted: true }
}

export function inSrc(layout, file) {
  return layout.srcDir === '.' ? file : `${layout.srcDir}/${file}`
}

const ROOT_ALIAS = /^(?:@@|~~)\//
const SRC_ALIAS = { nuxt: /^[@~]\//, vite: /^@\// }

export function aliasedPath(layout, specifier) {
  if (layout.framework === 'nuxt' && ROOT_ALIAS.test(specifier)) return specifier.slice(3)
  return SRC_ALIAS[layout.framework].test(specifier) ? inSrc(layout, specifier.slice(2)) : null
}

export function srcLabel(layout) {
  return layout.srcDir === '.' ? 'the project root' : `${layout.srcDir}/`
}

export function nuxtConfigText(projectDir, layout) {
  return layout.nuxtConfig ? readText(join(projectDir, layout.nuxtConfig)) : ''
}

export function lintRoot(projectDir) {
  const layout = appLayout(projectDir)
  if (layout.framework === 'nuxt') return layout.srcDir
  return isDir(join(projectDir, 'src')) ? 'src' : '.'
}
