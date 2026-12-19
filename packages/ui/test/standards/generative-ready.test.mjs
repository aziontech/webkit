import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { checkGenerative, schemaProblems } from '../../scripts/check-generative.mjs'
import { CHAT_COMPONENTS } from '../../scripts/lib/content-channels.mjs'
import { GATES } from '../../scripts/run-gates.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const ROOT = resolve(PKG, '../..')
const catalog = () => JSON.parse(readFileSync(join(PKG, 'catalog/generative.json'), 'utf8'))

test('the shipped chat channel is generative-ready', () => {
  assert.deepEqual(checkGenerative(), [])
})

test('a string without maxLength or an array without maxItems fails', () => {
  const tampered = catalog()
  delete tampered.components.Alert.props.properties.title.maxLength
  delete tampered.components.BarList.props.properties.items.maxItems
  const problems = checkGenerative({ catalog: tampered })
  assert.ok(problems.some((p) => p.startsWith('Alert.props.title: a string without maxLength')))
  assert.ok(problems.some((p) => p.startsWith('BarList.props.items: an array without maxItems')))
})

test('a prop that cannot travel in JSON fails', () => {
  assert.match(schemaProblems({ type: 'function' }, 'x').join(), /cannot travel in JSON/)
  assert.match(schemaProblems({}, 'x').join(), /can carry anything/)
  assert.match(
    schemaProblems({ type: 'object', properties: {} }, 'x').join(),
    /additionalProperties: false/
  )
})

test('an icon without the az icon-name pattern fails, since it is bound as a class', () => {
  assert.match(
    schemaProblems({ type: 'string', maxLength: 300 }, 'Button.props.icon').join(),
    /an icon \(bound as a class\) without the az icon-name pattern/
  )
  assert.match(
    schemaProblems({ type: 'string', maxLength: 300 }, 'X.props.trailingIcon').join(),
    /icon-name pattern/
  )
  assert.deepEqual(schemaProblems({ type: 'string', maxLength: 300 }, 'X.props.iconPosition'), [])
})

test('a second actionable component needs a recorded reason', () => {
  const tampered = catalog()
  tampered.components.Tag.actionable = true
  assert.ok(
    checkGenerative({ catalog: tampered }).includes(
      'Tag: actionable without an actionableReason in the chat channel'
    )
  )
  const registry = { ...CHAT_COMPONENTS, Tag: { ...CHAT_COMPONENTS.Tag, actionableReason: 'test' } }
  assert.deepEqual(checkGenerative({ catalog: tampered, registry }), [])
})

test('an entry without a description fails, and the catalog and the registry stay in step', () => {
  const tampered = catalog()
  tampered.components.Badge.description = ''
  delete tampered.components.Tracker
  const problems = checkGenerative({ catalog: tampered })
  assert.ok(problems.includes('Badge: no description'))
  assert.ok(problems.some((p) => p.startsWith('Tracker: in the chat channel but not in')))
})

test('check:generative is a gate and runs in CI', () => {
  assert.ok(GATES.some((gate) => gate.id === 'generative'))
  const workflow = readFileSync(join(ROOT, '.github/workflows/governance.yml'), 'utf8')
  assert.match(workflow, /run: pnpm --filter @aziontech\/ui run check:generative\n/)
})

test('the rule is shipped and the generative skill is enforced by it', () => {
  const rule = readFileSync(join(ROOT, 'rules/azion-ui-generative-ready.md'), 'utf8')
  assert.match(rule, /check:generative/)
  assert.match(rule, /generative-ready\.test\.ts/)
  const skill = readFileSync(join(ROOT, 'skills/azion-ui-generative-ui/SKILL.md'), 'utf8')
  assert.match(skill, /^enforced_by: \[.*azion-ui-generative-ready.*\]$/m)
})
