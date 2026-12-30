import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import {
  bodyChecksum,
  CONSTRAINTS_FILE,
  constraintsReferenceErrors,
  historyErrors,
  orphanParts,
  parseSpecFile,
  templateSectionErrors,
  validateFrontmatter
} from './spec.mjs'

const SHIPPABLE_STATUSES = ['approved', 'implemented']
const SPEC_EXEMPT = new Set(['_template.md', CONSTRAINTS_FILE, 'README.md'])

export function specFiles(specsDir) {
  return readdirSync(specsDir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.md') && !SPEC_EXEMPT.has(e.name))
    .map((e) => e.name)
    .sort()
}

function componentShipped(frontmatter, repoRoot) {
  if (!frontmatter?.name || !frontmatter?.category) return false
  return existsSync(
    resolve(repoRoot, 'packages/ui/src/components', frontmatter.category, frontmatter.name)
  )
}

function specIntegrityErrors(parsed, { shipped = false } = {}) {
  const { frontmatter, body, frame = '' } = parsed
  const fmErrors = validateFrontmatter(frontmatter)
  if (fmErrors.length) {
    return [
      {
        kind: 'frontmatter',
        lines: ['Spec frontmatter invalid:', ...fmErrors.map((e) => `  - ${e}`)]
      }
    ]
  }
  const errors = []
  const templateErrors = templateSectionErrors(frontmatter, body)
  if (templateErrors.length) {
    errors.push({
      kind: 'template',
      lines: [
        'Spec does not follow the current template (.specs/_template.md):',
        ...templateErrors.map((e) => `  - ${e}`)
      ]
    })
  }
  const constraintErrors = constraintsReferenceErrors(body)
  if (constraintErrors.length) {
    errors.push({
      kind: 'constraints',
      lines: [
        `Spec does not use the one constraints file (.specs/${CONSTRAINTS_FILE}):`,
        ...constraintErrors.map((e) => `  - ${e}`),
        '',
        'Copy the ## Constraints section of .specs/_template.md: it holds the link and nothing else.'
      ]
    })
  }
  const history = historyErrors(body + frame)
  if (history.length) {
    errors.push({
      kind: 'history',
      lines: [
        'Spec carries decision history. A spec says only what the component is:',
        ...history.map((e) => `  - ${e}`),
        '',
        'Keep the rule in its section, and put the reason in a row of contributing/docs/DECISIONS.md. A literal that looks like a code goes in backticks.'
      ]
    })
  }
  const status = frontmatter.status
  if (!SHIPPABLE_STATUSES.includes(status)) {
    errors.push({
      kind: 'status',
      lines: [
        `Spec status is "${status}". A spec must be "approved" or "implemented" before a component is written or merged.`,
        '',
        'Run spec-validator: it flips draft → approved when the body satisfies every rule.'
      ]
    })
  } else if (shipped && status !== 'implemented') {
    errors.push({
      kind: 'shipped-status',
      lines: [
        `Spec status is "${status}" but the component is shipped. A shipped component's spec stays "implemented".`
      ]
    })
  }
  if (frontmatter.checksum && SHIPPABLE_STATUSES.includes(status)) {
    const actual = bodyChecksum(body + frame)
    if (actual !== frontmatter.checksum) {
      errors.push({
        kind: 'checksum',
        lines: [
          'Spec body was modified after approval (checksum mismatch).',
          `  expected: ${frontmatter.checksum}`,
          `  actual:   ${actual}`,
          '',
          'When the edit is intended, seal it: pnpm --filter @aziontech/ui check:spec-integrity --write <name>'
        ]
      })
    }
  }
  return errors
}

export function checkSpecFile(specPath, repoRoot, opts = {}) {
  let parsed
  try {
    parsed = parseSpecFile(specPath)
  } catch (e) {
    return [{ kind: 'read', lines: [`Cannot read spec: ${e?.message ?? e}`] }]
  }
  const shipped = opts.shipped ?? componentShipped(parsed.frontmatter, repoRoot)
  return specIntegrityErrors(parsed, { ...opts, shipped })
}

export function checkAllSpecs(repoRoot) {
  const specsDir = join(repoRoot, '.specs')
  const failures = []
  for (const name of specFiles(specsDir)) {
    const errors = checkSpecFile(join(specsDir, name), repoRoot)
    if (errors.length) failures.push({ file: `.specs/${name}`, errors })
  }
  for (const part of orphanParts(specsDir)) {
    const spec = `${part.split('/')[0]}.md`
    failures.push({
      file: `.specs/${part}`,
      errors: [
        {
          kind: 'orphan',
          lines: [
            `No spec reads this file. Add its \`Part:\` line to .specs/${spec}, or delete it.`
          ]
        }
      ]
    })
  }
  return failures
}

const setField = (head, key, value) =>
  new RegExp(`^${key}:`, 'm').test(head)
    ? head.replace(new RegExp(`^${key}:.*$`, 'm'), `${key}: ${value}`)
    : `${head}\n${key}: ${value}`

/**
 * Recomputes `checksum` and sets `last_updated` on each spec whose body changed since its checksum
 * was written, in the file or in one of its parts. A spec with any other error is refused, never sealed. `names` limits the run to those
 * specs. Returns { written, refused } with repo-relative paths.
 */
export function refreshChecksums(repoRoot, { names = [], today } = {}) {
  const specsDir = join(repoRoot, '.specs')
  const all = specFiles(specsDir)
  const wanted = names.map((name) => `${name.replace(/^.*\//, '').replace(/\.md$/, '')}.md`)
  const unknown = wanted.filter((name) => !all.includes(name))
  const written = []
  const refused = unknown.map((name) => ({ file: `.specs/${name}`, kinds: ['missing'] }))
  for (const name of wanted.length ? all.filter((n) => wanted.includes(n)) : all) {
    const path = join(specsDir, name)
    const kinds = checkSpecFile(path, repoRoot).map((e) => e.kind)
    if (!kinds.includes('checksum')) continue
    const other = kinds.filter((kind) => kind !== 'checksum')
    if (other.length) {
      refused.push({ file: `.specs/${name}`, kinds: other })
      continue
    }
    const [, head, body] = readFileSync(path, 'utf-8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
    const whole = parseSpecFile(path)
    const checksum = bodyChecksum(whole.body + whole.frame)
    const sealed = setField(setField(head, 'checksum', checksum), 'last_updated', today)
    writeFileSync(path, `---\n${sealed}\n---\n${body}`)
    written.push(`.specs/${name}`)
  }
  return { written, refused }
}
