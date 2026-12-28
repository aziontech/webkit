import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { applyPlan } from '../../src/cli/apply.js'
import { listBundle, stamp } from '../../src/cli/bundle.js'
import { createStarter } from '../../src/cli/create.js'
import { planDoctor } from '../../src/cli/doctor.js'
import {
  askSurfaces,
  parseSurfaces,
  ruleSurfaces,
  storedSurfaces,
  suggestedSurfaces,
  SURFACES_FILE
} from '../../src/cli/surfaces.js'
import { planSync } from '../../src/cli/sync.js'
import { cli } from './lib/cli-project.mjs'

const ALL_RULES = listBundle()
  .filter((rel) => rel.startsWith('rules/'))
  .map((rel) => rel.slice('rules/azion-ui-'.length, -'.md'.length))

const RETIRED = [
  'comments',
  'component-structure',
  'composables',
  'deprecation',
  'emits',
  'naming',
  'prop-vocabulary',
  'props',
  'root-element',
  'slots',
  'testid',
  'v-model'
]

function withProject(run) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-surfaces-'))
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'demo', version: '1.0.0' }))
  const done = () => rmSync(dir, { recursive: true, force: true })
  try {
    const result = run(dir)
    if (result?.then) return result.finally(done)
    done()
    return result
  } catch (error) {
    done()
    throw error
  }
}

const rulePath = (dir, name) => join(dir, `.agents/rules/azion-ui-${name}.md`)
const rulesIn = (dir) =>
  readdirSync(join(dir, '.agents/rules'))
    .map((file) => file.slice('azion-ui-'.length, -'.md'.length))
    .sort()
const missingIn = (dir) => ALL_RULES.filter((name) => !rulesIn(dir).includes(name))
const sync = (dir, options) => applyPlan(dir, planSync(dir, options).actions)
const agentFiles = (dir) => planDoctor(dir).find((entry) => entry.check === 'agent files')

const LEFT_OUT = {
  app: ['sections', 'site-pages'],
  site: ['api-data', 'generative-ready', 'keyboard', 'navigation-levels'],
  docs: ['api-data', 'sections', 'site-pages']
}

for (const [surface, left] of Object.entries(LEFT_OUT)) {
  test(`init --surface ${surface} copies the shared rules and the ones for ${surface}`, () =>
    withProject((dir) => {
      const run = cli(dir, 'init', '-y', '--surface', surface)
      assert.equal(run.code, 0, run.stderr)
      assert.deepEqual(missingIn(dir), left)
      assert.deepEqual(storedSurfaces(dir), [surface])
      assert.equal(agentFiles(dir).status, 'ok')
      assert.match(agentFiles(dir).detail, new RegExp(`rules for: ${surface}`))
      assert.equal(planSync(dir).drift, false, 'the stored choice is enough for the next sync')
    }))
}

test('an app of several types gets the rules of each, and all is every rule', () =>
  withProject((dir) => {
    sync(dir, { surfaces: ['app', 'site'] })
    assert.deepEqual(missingIn(dir), [])
    sync(dir, { surfaces: ['app', 'docs'] })
    assert.deepEqual(missingIn(dir), ['sections', 'site-pages'])
    assert.deepEqual(parseSurfaces('all'), ['app', 'site', 'docs'])
    assert.deepEqual(parseSurfaces('docs, app'), ['app', 'docs'])
    assert.equal(parseSurfaces('console'), null)
    assert.equal(parseSurfaces(''), null)
  }))

test('a run with no type and no prompt copies every rule and says so', () =>
  withProject((dir) => {
    const run = cli(dir, 'init', '-y')
    assert.equal(run.code, 0, run.stderr)
    assert.match(run.stdout, /no app type is set/)
    assert.deepEqual(missingIn(dir), [])
    assert.equal(existsSync(join(dir, SURFACES_FILE)), false)
    assert.equal(agentFiles(dir).status, 'ok')
    assert.match(agentFiles(dir).detail, /no app type is set/)
  }))

test('changing the type adds and deletes the right rules, never an edited one', () =>
  withProject((dir) => {
    sync(dir, { surfaces: ['site'] })
    const own = `${readFileSync(rulePath(dir, 'site-pages'), 'utf8')}\nOur own line.\n`
    writeFileSync(rulePath(dir, 'site-pages'), own)

    const check = cli(dir, 'sync', '--check', '--surface', 'app')
    assert.equal(check.code, 1)
    assert.match(check.stdout, /DELETE \.agents\/rules\/azion-ui-sections\.md \(unused\)/)
    assert.match(check.stdout, /COPY {3}\.agents\/rules\/azion-ui-keyboard\.md/)
    assert.deepEqual(storedSurfaces(dir), ['site'], '--check writes nothing')

    const run = cli(dir, 'sync', '--force', '--surface', 'app')
    assert.equal(run.code, 0, run.stderr)
    assert.match(run.stdout, /KEEP {3}\.agents\/rules\/azion-ui-site-pages\.md \(kept\)/)
    assert.deepEqual(missingIn(dir), ['sections'])
    assert.equal(readFileSync(rulePath(dir, 'site-pages'), 'utf8'), own)
    assert.deepEqual(storedSurfaces(dir), ['app'])
    assert.equal(planSync(dir).drift, false, 'a kept file is not drift')
    assert.equal(agentFiles(dir).status, 'ok')
  }))

test('an install from before app types keeps every rule and loses the joined ones', () =>
  withProject((dir) => {
    sync(dir)
    const old = (name) =>
      stamp(`# Rule: ${name}\n`, { source: `rules/azion-ui-${name}.md`, version: '5.9.0' })
    for (const name of RETIRED) writeFileSync(rulePath(dir, name), old(name))
    writeFileSync(rulePath(dir, 'slots'), `${old('slots')}\nOur own line.\n`)
    mkdirSync(join(dir, '.claude/rules'), { recursive: true })
    writeFileSync(join(dir, '.claude/rules/azion-ui-props.md'), old('props'))
    assert.match(agentFiles(dir).detail, /retired: \.agents\/rules\/azion-ui-props\.md/)

    const run = cli(dir, 'init', '-y')
    assert.equal(run.code, 0, run.stderr)
    assert.match(run.stdout, /DELETE \.agents\/rules\/azion-ui-props\.md/)
    assert.deepEqual(missingIn(dir), [])
    assert.deepEqual(rulesIn(dir), [...ALL_RULES, 'slots'].sort())
    assert.equal(existsSync(join(dir, '.claude/rules/azion-ui-props.md')), false)

    sync(dir, { surfaces: ['docs'] })
    assert.deepEqual(missingIn(dir), LEFT_OUT.docs)
  }))

test('a file edited between the plan and the write is left in place', () =>
  withProject((dir) => {
    sync(dir)
    const { actions } = planSync(dir, { surfaces: ['app'] })
    writeFileSync(
      rulePath(dir, 'sections'),
      `${readFileSync(rulePath(dir, 'sections'), 'utf8')}\nLate edit.\n`
    )
    applyPlan(dir, actions)
    assert.equal(existsSync(rulePath(dir, 'sections')), true)
    assert.equal(existsSync(rulePath(dir, 'site-pages')), false)
  }))

test('init --dry-run lists what it would delete and writes nothing', () =>
  withProject((dir) => {
    sync(dir)
    const run = cli(dir, 'init', '--dry-run', '--surface', 'app')
    assert.match(run.stdout, /PLAN {3}delete \.agents\/rules\/azion-ui-sections\.md/)
    assert.deepEqual(missingIn(dir), [])
    assert.equal(existsSync(join(dir, SURFACES_FILE)), false)
  }))

test('an unknown type stops init and sync before they write', () =>
  withProject((dir) => {
    for (const [command, status] of [
      ['init', 1],
      ['sync', 2]
    ]) {
      const run = cli(dir, command, '--surface', 'console')
      assert.equal(run.code, status)
      assert.match(run.stderr, /--surface takes app, site, docs/)
    }
    assert.equal(existsSync(join(dir, '.agents')), false)
  }))

test('a choice file nobody can read counts as no choice', () =>
  withProject((dir) => {
    sync(dir, { surfaces: ['app'] })
    writeFileSync(join(dir, SURFACES_FILE), '{ not json')
    assert.equal(storedSurfaces(dir), null)
    sync(dir)
    assert.deepEqual(missingIn(dir), [])
  }))

test('create stores the type of its template', () =>
  withProject((dir) => {
    const target = join(dir, 'my-site')
    createStarter(target, 'site')
    assert.deepEqual(storedSurfaces(target), ['site'])
    assert.deepEqual(missingIn(target), LEFT_OUT.site)
  }))

test('the question suggests the layouts the app imports and asks again after a wrong answer', () =>
  withProject(async (dir) => {
    mkdirSync(join(dir, 'src'))
    assert.deepEqual(suggestedSurfaces(dir), [])
    writeFileSync(
      join(dir, 'src/App.vue'),
      "<script setup>\n  import DocLayout from '@aziontech/ui/doc-layout'\n  import ConsoleLayout from '@aziontech/ui/console-layout'\n</script>\n"
    )
    assert.deepEqual(suggestedSurfaces(dir), ['app', 'docs'])
    const answers = ['consol', 'site']
    const asked = []
    const question = async (text) => {
      asked.push(text)
      return answers.shift()
    }
    assert.deepEqual(await askSurfaces(question, ['app', 'docs']), ['site'])
    assert.equal(asked.length, 2)
    assert.match(asked[0], /\[app,docs\]/)
    assert.deepEqual(await askSurfaces(async () => '', ['app']), ['app'])
    assert.deepEqual(await askSurfaces(async () => '', []), ['app', 'site', 'docs'])
  }))

test('a rule with no list, or a wrong one, serves every app', () => {
  assert.deepEqual(ruleSurfaces('# Rule: x\n'), ['app', 'site', 'docs'])
  assert.deepEqual(ruleSurfaces('---\nsurfaces: [console]\n---\n'), ['app', 'site', 'docs'])
  assert.deepEqual(ruleSurfaces('---\nsurfaces: [docs]\n---\n'), ['docs'])
})
