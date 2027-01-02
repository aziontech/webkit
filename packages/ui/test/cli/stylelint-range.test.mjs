import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { planInit } from '../../src/cli/plan.js'
import {
  appNode,
  STYLELINT_LEGACY_RANGE,
  STYLELINT_RANGE,
  stylelintRangeFor
} from '../../src/cli/toolchain.js'

function withProject(pkg, files, run) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-stylelint-'))
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'app', ...pkg }, null, 2))
  for (const [rel, content] of Object.entries(files)) writeFileSync(join(dir, rel), content)
  try {
    return run(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const stylelintAction = (plan) => plan.find((a) => a.type === 'add-dep' && a.dep === 'stylelint')
const stylelintAdvice = (plan) =>
  plan.find((a) => a.type === 'advise' && a.message.startsWith('stylelint '))

test('stylelint 18 only when every Node the range admits runs it', () => {
  for (const node of [
    '^22.22.2',
    '>=22.22.2',
    '^24.15.0',
    '24.15.0',
    '>=26',
    '^22.22.2 || ^24.15.0'
  ]) {
    assert.equal(stylelintRangeFor(node), STYLELINT_RANGE, node)
  }
  for (const node of ['>=20', '^20.19.0 || >=22.12.0', '^22.12.0', '>=24', '22.22.1', '18.x']) {
    assert.equal(stylelintRangeFor(node), STYLELINT_LEGACY_RANGE, node)
  }
  assert.equal(stylelintRangeFor('>=20 <25'), STYLELINT_LEGACY_RANGE)
  assert.equal(stylelintRangeFor('lts/*'), STYLELINT_LEGACY_RANGE)
})

test('the app Node comes from engines, then .nvmrc or .node-version, then the running Node', () => {
  withProject({ engines: { node: '>=20' } }, { '.nvmrc': '24.15.0\n' }, (dir) => {
    assert.deepEqual(appNode(dir, { engines: { node: '>=20' } }), {
      node: '>=20',
      source: 'engines.node'
    })
  })
  withProject({}, { '.nvmrc': 'v24.15.0\n' }, (dir) => {
    assert.deepEqual(appNode(dir, {}), { node: '24.15.0', source: '.nvmrc' })
  })
  withProject({}, { '.node-version': '24\n' }, (dir) => {
    const { node, source } = appNode(dir, {})
    assert.equal(source, '.node-version')
    assert.equal(stylelintRangeFor(node), STYLELINT_RANGE)
  })
  withProject({}, { '.nvmrc': 'lts/*\n' }, (dir) => {
    assert.deepEqual(appNode(dir, {}), {
      node: process.versions.node,
      source: 'the Node running init'
    })
  })
})

test('init writes stylelint 18 for an app whose engines allow it', () => {
  withProject({ engines: { node: '>=24.15.0' } }, {}, (dir) => {
    const plan = planInit(dir, { wireEntry: false })
    assert.equal(stylelintAction(plan).version, STYLELINT_RANGE)
    assert.equal(stylelintAdvice(plan), undefined)
  })
})

test('init writes stylelint 17 and says why when the engines admit an older Node', () => {
  withProject({ engines: { node: '>=20.19.0' } }, {}, (dir) => {
    const plan = planInit(dir, { wireEntry: false })
    assert.equal(stylelintAction(plan).version, STYLELINT_LEGACY_RANGE)
    assert.match(stylelintAdvice(plan).message, /engines\.node \(">=20\.19\.0"\)/)
    assert.ok(stylelintAdvice(plan).message.includes(`stylelint@${STYLELINT_RANGE}`))
  })
})

test('init keeps a declared stylelint 17 even when the Node allows 18', () => {
  const pkg = { engines: { node: '>=24.15.0' }, devDependencies: { stylelint: '^17.7.0' } }
  withProject(pkg, {}, (dir) => {
    const plan = planInit(dir, { wireEntry: false })
    assert.equal(stylelintAction(plan).keep, '^17.7.0')
    assert.equal(stylelintAction(plan).replace, undefined)
  })
})

test('init upgrades a stylelint older than 17 to the range the Node allows', () => {
  const pkg = { engines: { node: '^22.22.2' }, devDependencies: { stylelint: '^16.0.0' } }
  withProject(pkg, {}, (dir) => {
    const action = stylelintAction(planInit(dir, { wireEntry: false }))
    assert.equal(action.version, STYLELINT_RANGE)
    assert.equal(action.replace, '^16.0.0')
  })
})
