import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'

import { parseArgs } from '../../src/cli/commands/args.js'
import { cleanup, cli, makeProject } from './lib/cli-project.mjs'

const parse = (...args) => parseArgs(['node', 'cli.js', ...args])

test('a value flag with no value is reported and leaves the next flag alone', () => {
  const parsed = parse('add', 'x', '--variant', '--dry-run')
  assert.equal(parsed.variant, undefined)
  assert.equal(parsed.dryRun, true)
  assert.deepEqual(parsed.missingValues, ['--variant'])
  assert.deepEqual(parse('create', 'app', '--template').missingValues, ['--template'])
})

test('a negative number is a value', () => {
  const parsed = parse('check', '--max-warnings', '-1')
  assert.equal(parsed.maxWarnings, '-1')
  assert.deepEqual(parsed.missingValues, [])
})

test('only the first positional is the command', () => {
  assert.deepEqual(parse('search', 'search').args, ['search'])
  assert.deepEqual(parse('search', 'table', 'search').args, ['table', 'search'])
  const flagFirst = parse('--dest', 'foo', 'add', 'x')
  assert.equal(flagFirst.command, 'add')
  assert.equal(flagFirst.dest, 'foo')
  assert.deepEqual(flagFirst.args, ['x'])
  assert.equal(parse('--json').command, null)
})

test('the CLI stops before writing when a flag misses its value', () => {
  const dir = makeProject()
  try {
    const before = readdirSync(dir)
    const run = cli(dir, 'add', 'create/create-hub', '--dest', '--dry-run')
    assert.equal(run.code, 1)
    assert.equal(run.stderr, '--dest needs a value\n')
    assert.deepEqual(readdirSync(dir), before)
  } finally {
    cleanup(dir)
  }
})
