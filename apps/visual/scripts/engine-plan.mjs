#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

import { ENGINES } from '../../../scripts/test-engines.mjs'
import { changedScope, importGraph } from './changed-scope.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const UI = join(ROOT, 'packages/ui')

const TESTS_PER_SHARD = 50
const GROUPS_PER_SHARD = 120
const COMPONENT_SHARDS = 8
const PAGE_SHARDS = 2

const PULL_REQUEST_PROJECTS = ['desktop-firefox', 'desktop-webkit', 'phone-webkit']

const EVERY_COMPONENT =
  /^(packages\/(theme|icons)\/|packages\/ui\/(package\.json|src\/styles)|pnpm-|package\.json$)/

const engines = Object.values(ENGINES)
const range = (count) => Array.from({ length: count }, (_, index) => index + 1)
const shardsFor = (count, size, max) => range(Math.min(max, Math.ceil(count / size)))

const testsIn = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true })
        .filter((file) => file.endsWith('.test.ts'))
        .map((file) => join(dir, file))
    : []

export const fullPlan = () => ({
  browsers: engines.filter((engine) => engine.components).map((engine) => engine.browser),
  componentShards: range(COMPONENT_SHARDS),
  tests: [],
  projects: engines.flatMap((engine) => engine.projects),
  pageShards: range(PAGE_SHARDS),
  scope: { all: true, examples: [], blocks: [] }
})

function dependentsOf(file, graph) {
  const direct = [...(graph.dependents.get(file) ?? [])]
  const reexport = join(dirname(file), 'index.ts')
  return file !== reexport && direct.includes(reexport)
    ? [...direct, ...(graph.dependents.get(reexport) ?? [])]
    : direct
}

export function changedTests(changed, graph) {
  const files = new Set()
  const add = (path) => {
    const rel = relative(UI, path)
    const component = rel.match(/^src\/components\/[^/]+\/[^/]+(?=\/)/)
    if (component) testsIn(join(UI, component[0])).forEach((file) => files.add(file))
    const block = rel.match(/^blocks\/([^/]+\/[^/]+)\//)
    const blockTest = block && join(UI, 'src/test/blocks', `${block[1]}.test.ts`)
    if (blockTest && existsSync(blockTest)) files.add(blockTest)
  }
  for (const file of changed.filter((path) => path.startsWith('packages/ui/'))) {
    const abs = join(ROOT, file)
    if (file.endsWith('.test.ts') && file.startsWith('packages/ui/src/') && existsSync(abs)) {
      files.add(abs)
      continue
    }
    add(abs)
    if (/^packages\/ui\/src\/(composables|utils)\//.test(file)) {
      testsIn(dirname(abs)).forEach((test) => files.add(test))
      for (const dependent of dependentsOf(abs, graph)) add(dependent)
    }
  }
  return [...files].map((file) => relative(UI, file)).sort()
}

export function changedPlan(changed, graph = importGraph(ROOT)) {
  const scope = changedScope(changed, ROOT, graph)
  if (changed.some((file) => EVERY_COMPONENT.test(file))) {
    return { ...fullPlan(), projects: PULL_REQUEST_PROJECTS }
  }
  const tests = changedTests(changed, graph)
  const groups = scope.examples.length + scope.blocks.length
  return {
    browsers: fullPlan().browsers,
    componentShards: shardsFor(tests.length, TESTS_PER_SHARD, COMPONENT_SHARDS),
    tests,
    projects: PULL_REQUEST_PROJECTS,
    pageShards: scope.all ? range(PAGE_SHARDS) : shardsFor(groups, GROUPS_PER_SHARD, PAGE_SHARDS),
    scope
  }
}

function changedFiles(base, head) {
  try {
    return execFileSync('git', ['diff', '--name-only', base, head], { cwd: ROOT, encoding: 'utf8' })
      .split('\n')
      .filter(Boolean)
  } catch {
    return null
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { values } = parseArgs({
    options: {
      base: { type: 'string', default: '' },
      head: { type: 'string', default: 'HEAD' }
    }
  })
  const changed = values.base ? changedFiles(values.base, values.head) : null
  const plan = changed ? changedPlan(changed) : fullPlan()
  const lines = Object.entries({
    browsers: JSON.stringify(plan.browsers),
    'component-shards': JSON.stringify(plan.componentShards),
    'component-total': plan.componentShards.length,
    tests: plan.tests.join(' '),
    projects: JSON.stringify(plan.projects),
    'page-shards': JSON.stringify(plan.pageShards),
    'page-total': plan.pageShards.length,
    scope: JSON.stringify(plan.scope)
  }).map(([key, value]) => `${key}=${value}`)
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`)
  console.log(lines.join('\n'))
}
