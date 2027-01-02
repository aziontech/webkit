#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { globSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export const TOOLKIT_PARTS = {
  types: ['test/copyable/', 'test/docs/'],
  cli: ['test/cli/']
}

export const TOOLKIT_PART_NAMES = [...Object.keys(TOOLKIT_PARTS), 'checks', 'all']

export function toolkitFiles(cwd = PKG) {
  return globSync('test/**/*.test.mjs', { cwd })
    .map((file) => file.split('\\').join('/'))
    .sort()
}

export function partFiles(part, files) {
  if (part === 'all') return files
  const inPart = (file, name) => TOOLKIT_PARTS[name].some((dir) => file.startsWith(dir))
  if (part === 'checks')
    return files.filter((file) => !Object.keys(TOOLKIT_PARTS).some((name) => inPart(file, name)))
  if (!TOOLKIT_PARTS[part]) throw new Error(`unknown part "${part}"`)
  return files.filter((file) => inPart(file, part))
}

export function parseToolkitArgs(argv) {
  let part = 'all'
  const rest = []
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--part') part = argv[++i] ?? ''
    else if (arg.startsWith('--part=')) part = arg.slice(7)
    else rest.push(arg)
  }
  if (!TOOLKIT_PART_NAMES.includes(part))
    throw new Error(`--part takes one of ${TOOLKIT_PART_NAMES.join(', ')}, not "${part}"`)
  return { part, rest }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  let args
  try {
    args = parseToolkitArgs(process.argv.slice(2))
  } catch (error) {
    process.stderr.write(`test-toolkit: ${error.message}\n`)
    process.exit(2)
  }
  const files = partFiles(args.part, toolkitFiles())
  if (!files.length) {
    process.stderr.write(`test-toolkit: no test file in part "${args.part}"\n`)
    process.exit(1)
  }
  const { status, signal } = spawnSync(process.execPath, ['--test', ...args.rest, ...files], {
    cwd: PKG,
    stdio: 'inherit'
  })
  process.exit(status ?? (signal ? 1 : 0))
}
