#!/usr/bin/env node
import { spawnSync } from 'node:child_process'

import { hostFactor, timeProblem } from './lib/build-budgets.mjs'
import { nodeCommand } from './lib/package-bin.mjs'

const [key, ...command] = process.argv.slice(2)
if (!key || !command.length) {
  console.error('usage: node scripts/timed.mjs <budget key> <command> [args...]')
  process.exit(2)
}

const [file, args] = nodeCommand(command[0], command.slice(1))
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
