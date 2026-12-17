#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { REPO_ROOT, resolveBase } from './lib/base-ref.mjs'
import { changedFiles, componentDirs, testsForChanges } from './lib/touched-tests.mjs'
import { LOAD_SENSITIVE_SUITES } from '../src/test/load-sensitive.ts'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export const BROWSER_HINT =
  'Chromium for Playwright is not installed: run `pnpm --filter @aziontech/ui exec playwright install chromium`, then push again.'

const MISSING_BROWSER = /Executable doesn't exist|browserType\.launch|playwright install/i

export async function chromiumInstalled() {
  try {
    const { chromium } = await import('playwright')
    return existsSync(chromium.executablePath())
  } catch {
    return false
  }
}

export function touchedTests({ pkgDir = PKG, repoRoot = REPO_ROOT, env = process.env } = {}) {
  const base = resolveBase({ env })
  if (!base) return { base: null, tests: [] }
  const tests = testsForChanges(changedFiles(repoRoot, base.commit), {
    components: componentDirs(pkgDir),
    exists: (path) => existsSync(join(pkgDir, path))
  })
  return { base, tests }
}

export async function main() {
  const { base, tests } = touchedTests()
  if (!base) {
    console.log('Browser tests of touched parts: no base branch found, nothing to compare.')
    return 0
  }
  const against = `${base.ref} (${base.commit.slice(0, 9)})`
  if (!tests.length) {
    console.log(`Browser tests of touched parts: nothing touched against ${against}.`)
    return 0
  }
  if (!(await chromiumInstalled())) {
    console.error(BROWSER_HINT)
    return 1
  }
  console.log(`Browser tests of touched parts against ${against}:`)
  for (const test of tests) console.log(`  ${test}`)
  const serial = tests.filter((test) => LOAD_SENSITIVE_SUITES.includes(test))
  const parallel = tests.filter((test) => !LOAD_SENSITIVE_SUITES.includes(test))
  const runs = [
    parallel.length ? ['run', '--passWithNoTests', '--retry=2', ...parallel] : null,
    serial.length
      ? ['run', '--passWithNoTests', '--no-file-parallelism', '--retry=2', ...serial]
      : null
  ].filter(Boolean)
  let failed = false
  for (const args of runs) {
    const res = spawnSync('pnpm', ['exec', 'vitest', ...args], {
      cwd: PKG,
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024
    })
    const output = `${res.stdout ?? ''}${res.stderr ?? ''}`
    if (res.status !== 0 && MISSING_BROWSER.test(output)) {
      console.error(BROWSER_HINT)
      return 1
    }
    process.stdout.write(output)
    if (res.error) console.error(`vitest: ${res.error.message}`)
    if (res.status !== 0) failed = true
  }
  return failed ? 1 : 0
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exit(await main())
}
