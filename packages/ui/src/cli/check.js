import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import { physicalDirectionClasses } from '../eslint-plugin/lib/direction-classes.js'
import { blockDrift } from './blocks.js'
import { rewriteImports } from './blocks/imports.js'
import { readManifest } from './blocks/manifest.js'
import { cssScanFindings, stylelintFindings } from './css-check.js'
import { planDoctor } from './doctor.js'
import { loadMigration, migrateSource, REVIEW_WARNING } from './migrate.js'
import { runNavigationCheck } from './navigation-check.js'
import { ESLINT_CONFIG_CANDIDATES, firstExisting } from './plan.js'
import { resolveEslintBin, runESLint } from './report.js'
import { PACKAGE_NAME } from './source.js'

const MIGRATION_MAJOR = 6
const SOURCE_EXT = /\.(vue|ts|tsx|js|jsx|mjs|cjs)$/
const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.nuxt',
  '.output',
  'coverage',
  'public'
])
const SUBPATH = /['"`]@aziontech\/ui\/([^'"`\s]+)['"`]/g
const CLASS_ATTR = /\bclass\s*=\s*"([^"]*)"/g
const HEX = /#[0-9a-fA-F]{3,8}\b/
const PALETTE =
  /\b(?:bg|text|border|ring|outline|fill|stroke|divide|placeholder|caret|accent)-(?:gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/

const toPosix = (p) => p.split(sep).join('/')

function sourceFiles(dir, out = []) {
  let names = []
  try {
    names = readdirSync(dir)
  } catch {
    return out
  }
  for (const name of names) {
    if (SKIP_DIRS.has(name) || name.startsWith('.')) continue
    const p = join(dir, name)
    const s = statSync(p)
    if (s.isDirectory()) sourceFiles(p, out)
    else if (SOURCE_EXT.test(name)) out.push(p)
  }
  return out
}

function lineOf(text, index) {
  let line = 1
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) line++
  return line
}

function migrationWarnings(source, migration) {
  return migrateSource(source, migration, { declaredMajor: MIGRATION_MAJOR }).warnings
}

function migrationFindings(rel, source, migration, canonical) {
  const { changes, warnings: all } = migrateSource(source, migration, {
    declaredMajor: MIGRATION_MAJOR
  })
  const reviewed = new Set(
    canonical == null
      ? []
      : migrationWarnings(canonical, migration).filter((w) => REVIEW_WARNING.test(w))
  )
  const warnings = all.filter((w) => !reviewed.has(w))
  return [
    ...(changes.length
      ? [
          {
            source: 'migration',
            severity: 'error',
            file: rel,
            message: `v5 names: ${changes.join('; ')} — run \`npx ${PACKAGE_NAME} migrate v6\`.`
          }
        ]
      : []),
    ...warnings
      .filter((w) => !/is not an export of v\d/.test(w))
      .map((w) => ({
        source: 'migration',
        severity:
          /^(PrimeIcons class|Azion icon)/.test(w) || REVIEW_WARNING.test(w) ? 'warn' : 'error',
        file: rel,
        message: `${REVIEW_WARNING.test(w) ? 'v5 value to review' : 'v5 API to replace by hand'}: ${w} (MIGRATION_V6.md).`
      }))
  ]
}

function importFindings(rel, source, exportsSet, renamed) {
  const out = []
  for (const m of source.matchAll(SUBPATH)) {
    const sub = m[1]
    if (exportsSet.has(sub) || renamed.has(sub)) continue
    out.push({
      source: 'imports',
      severity: 'error',
      file: rel,
      line: lineOf(source, m.index),
      message: `${PACKAGE_NAME}/${sub} is not exported by the installed ${PACKAGE_NAME}: look it up with \`npx ${PACKAGE_NAME} search ${sub.split('/').pop()}\`.`
    })
  }
  return out
}

function styleFindings(rel, source) {
  if (!rel.endsWith('.vue')) return []
  const out = []
  for (const m of source.matchAll(CLASS_ATTR)) {
    const line = lineOf(source, m.index)
    for (const hit of physicalDirectionClasses(m[1])) {
      out.push({
        source: 'style',
        severity: 'error',
        file: rel,
        line,
        rule: 'no-physical-direction',
        message: `physical direction utility "${hit.cls}" does not mirror under RTL: use "${hit.fix}".`
      })
    }
    const palette = m[1].match(PALETTE)
    const hex = m[1].match(HEX)
    if (palette || hex) {
      out.push({
        source: 'style',
        severity: 'error',
        file: rel,
        line,
        rule: 'no-hardcoded-color',
        message: `hardcoded colour "${(palette || hex)[0]}": use a semantic token class.`
      })
    }
  }
  return out
}

function lintFindings(projectDir) {
  const config = firstExisting(projectDir, ESLINT_CONFIG_CANDIDATES)
  if (!config) return { ran: false, reason: 'no ESLint config', findings: [] }
  try {
    resolveEslintBin(projectDir)
  } catch {
    return { ran: false, reason: 'ESLint is not installed', findings: [] }
  }
  const lint = runESLint(projectDir, [existsSync(join(projectDir, 'src')) ? 'src' : '.'])
  if (!lint.ok) return { ran: false, reason: lint.reason.split('\n')[0], findings: [] }
  const findings = []
  for (const result of lint.results) {
    const rel = toPosix(relative(projectDir, result.filePath))
    for (const message of result.messages) {
      if (!message.ruleId?.startsWith('azion-ui/')) continue
      findings.push({
        source: 'lint',
        severity: 'error',
        file: rel,
        line: message.line,
        rule: message.ruleId,
        message: message.message
      })
    }
  }
  return { ran: true, findings }
}

function doctorFindings(projectDir) {
  return planDoctor(projectDir)
    .filter((c) => c.status !== 'ok')
    .map((c) => ({
      source: 'doctor',
      severity: c.status === 'fail' ? 'error' : 'warn',
      check: c.check,
      message: c.detail
    }))
}

function canonicalCopies(projectDir, ui) {
  const copies = new Map()
  let manifest
  try {
    manifest = readManifest(projectDir)
  } catch {
    return copies
  }
  for (const entry of Object.values(manifest.blocks)) {
    for (const file of entry.files || []) {
      const path = join(ui.root, file.source)
      if (existsSync(path)) {
        copies.set(file.path, rewriteImports(readFileSync(path, 'utf8'), file.imports))
      }
    }
  }
  return copies
}

function fileFindings(projectDir, files, ui, linted) {
  const migration = loadMigration(MIGRATION_MAJOR)
  const canonical = canonicalCopies(projectDir, ui)
  const renamed = new Set([...Object.keys(migration.components), ...Object.keys(migration.removed)])
  const findings = []
  for (const file of files) {
    const rel = toPosix(relative(projectDir, file))
    const source = readFileSync(file, 'utf8')
    if (!source.includes('@aziontech/ui') && !rel.endsWith('.vue')) continue
    findings.push(...migrationFindings(rel, source, migration, canonical.get(rel)))
    findings.push(...importFindings(rel, source, ui.exports, renamed))
    if (!linted.ran) findings.push(...styleFindings(rel, source))
  }
  return findings
}

function eslintOutcome(linted) {
  if (linted.ran) return linted.findings
  return [
    ...linted.findings,
    {
      source: 'lint',
      severity: 'warn',
      message: `ESLint did not run (${linted.reason}): only the built-in colour and direction scan covered the templates. Run \`npx ${PACKAGE_NAME} init\` to wire the full rule set.`
    }
  ]
}

function stylelintOutcome(projectDir, styled) {
  if (styled.ran) return styled.findings
  return [
    ...styled.findings,
    ...cssScanFindings(projectDir).findings,
    {
      source: 'stylelint',
      severity: 'warn',
      message:
        `Stylelint did not run (${styled.reason}): only the built-in CSS scan (the ` +
        `${PACKAGE_NAME}/stylelint-config rules) covered the styles. Run \`npx ${PACKAGE_NAME} ` +
        `init\` to wire it; the pre-commit hook runs it.`
    }
  ]
}

const NOT_LINTED = { ran: false, reason: '--no-lint', findings: [] }

export function runCheck(projectDir, ui, { lint = true } = {}) {
  const doctor = doctorFindings(projectDir)
  const files = sourceFiles(projectDir)
  const linted = lint ? lintFindings(projectDir) : NOT_LINTED
  const styled = lint ? stylelintFindings(projectDir) : NOT_LINTED
  const findings = [
    ...doctor,
    ...fileFindings(projectDir, files, ui, linted),
    ...eslintOutcome(linted),
    ...stylelintOutcome(projectDir, styled),
    ...blockDrift(projectDir, ui).map((f) => ({ source: 'blocks', ...f }))
  ]
  const errors = findings.filter((f) => f.severity === 'error').length
  return {
    package: PACKAGE_NAME,
    version: ui.version,
    installed: ui.installed,
    eslint: linted.ran,
    stylelint: styled.ran,
    scanned: files.length,
    errors,
    warnings: findings.length - errors,
    findings
  }
}

export async function withNavigation(result, projectDir, urls, options) {
  if (!urls?.length) return result
  const findings = [...result.findings, ...(await runNavigationCheck(projectDir, urls, options))]
  const errors = findings.filter((f) => f.severity === 'error').length
  return {
    ...result,
    routes: urls,
    errors,
    warnings: findings.length - errors,
    findings
  }
}

export function exitCodeFor(result, maxWarnings) {
  if (result.errors > 0) return 1
  if (maxWarnings != null && maxWarnings >= 0 && result.warnings > maxWarnings) return 1
  return 0
}

const SOURCE_ORDER = [
  'doctor',
  'migration',
  'imports',
  'lint',
  'style',
  'stylelint',
  'css',
  'blocks',
  'navigation'
]

function findingPlace(f) {
  if (f.check) return f.check
  if (!f.file) return ''
  return `${f.file}${f.line ? `:${f.line}` : ''}`
}

function findingLines(f) {
  const where = findingPlace(f)
  const [head, ...rest] = f.message.split('\n')
  return [
    `${f.severity === 'error' ? 'ERROR' : 'WARN '} ${where ? `${where} — ` : ''}${head}`,
    ...rest.map((line) => `      ${line}`)
  ]
}

function hasLimit(maxWarnings) {
  return maxWarnings != null && maxWarnings >= 0
}

export function formatCheck(result, maxWarnings) {
  const out = [`@aziontech/ui check — ${PACKAGE_NAME}@${result.version}`, '']
  for (const source of SOURCE_ORDER) {
    const group = result.findings.filter((f) => f.source === source)
    if (!group.length) continue
    out.push(`[${source}]`, ...group.flatMap(findingLines), '')
  }
  const limit = hasLimit(maxWarnings) ? ` (max ${maxWarnings})` : ''
  const routes = result.routes?.length ? ` and ${result.routes.length} route(s)` : ''
  out.push(
    `${result.errors} error(s), ${result.warnings} warning(s)${limit} in ${result.scanned} source file(s)${routes}.`,
    ''
  )
  return out.join('\n')
}
