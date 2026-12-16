#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

import { hostFactor, timeProblem } from './lib/build-budgets.mjs'

const [key, ...command] = process.argv.slice(2)
if (!key || !command.length) {
  console.error('usage: node scripts/timed.mjs <budget key> <command> [args...]')
  process.exit(2)
}

function resolveCommand(name, args) {
  if (name === 'node') return [process.execPath, args]
  try {
    const require = createRequire(join(process.cwd(), 'package.json'))
    const manifest = require.resolve(`${name}/package.json`)
    const { bin } = JSON.parse(readFileSync(manifest, 'utf8'))
    const entry = typeof bin === 'string' ? bin : bin?.[name]
    if (entry) return [process.execPath, [join(dirname(manifest), entry), ...args]]
  } catch {
    return [name, args]
  }
  return [name, args]
}

const [file, args] = resolveCommand(command[0], command.slice(1))
const startFactor = hostFactor()
const started = performance.now()
const { status, signal } = spawnSync(file, args, { stdio: 'inherit' })
if (status !== 0) process.exit(status ?? (signal ? 1 : 0))
const seconds = (performance.now() - started) / 1000
const problem = timeProblem(key, seconds, { factor: Math.max(startFactor, hostFactor()) })
if (problem) {
  console.error(`[budget] ${problem}`)
  process.exit(1)
}
console.log(`[budget] ${key} took ${seconds.toFixed(1)} s, within its limit`)
