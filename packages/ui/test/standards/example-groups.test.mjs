import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

import {
  checkExampleGroups,
  EXAMPLE_GROUPS,
  EXAMPLE_GROUPS_BLOCK,
  exampleGroupProblems
} from '../../scripts/lib/example-groups.mjs'
import {
  EXAMPLE_AGGREGATE_STEMS,
  EXAMPLE_STANDARD_BLOCKS
} from '../../scripts/lib/naming-rules.mjs'

const EXAMPLES = fileURLToPath(new URL('../../examples', import.meta.url))

const entry = (name, group, file = `${name.toLowerCase()}.vue`) => ({
  name,
  ...(group ? { group } : {}),
  summary: 'When to use it.',
  file
})

test('the example groups are the closed list, in the owner order', () => {
  assert.deepEqual(EXAMPLE_GROUPS, [
    'Variants',
    'Severities',
    'Statuses',
    'Types',
    'Sizes',
    'States',
    'Icons',
    'Content',
    'Layout',
    'Behavior',
    'Compositions'
  ])
})

test('a grouped examples.json in order passes, with Default first and ungrouped', () => {
  const json = {
    examples: [
      entry('Default', '', 'default.vue'),
      entry('Sizes', 'Sizes'),
      entry('Loading', 'States'),
      entry('Disabled', 'States'),
      entry('WithIcon', 'Icons', 'with-icon.vue')
    ]
  }
  assert.deepEqual(exampleGroupProblems(json), [])
})

test('one or two ungrouped examples pass; three do not', () => {
  assert.deepEqual(
    exampleGroupProblems({ examples: [entry('Default', ''), entry('Loading', '')] }),
    []
  )
  assert.equal(
    exampleGroupProblems({
      examples: [entry('Default', ''), entry('Loading', ''), entry('Empty', '')]
    }).length,
    1
  )
})

test('an unknown group, a group out of order, a later example with no group and a bad name fail', () => {
  const problems = exampleGroupProblems({
    examples: [
      entry('Default', 'Variants', 'default.vue'),
      entry('Sizes', 'Sizes'),
      entry('Outline', 'Variants'),
      entry('Kinds', 'Kinds'),
      entry('Loading', ''),
      { ...entry('Empty', 'States'), name: 'empty state' }
    ]
  })
  assert.equal(problems.length, 4, problems.join('\n'))
  assert.match(problems.join('\n'), /outline\.vue: group "Variants" comes after "Sizes"/)
  assert.match(problems.join('\n'), /kinds\.vue: group "Kinds" is not in/)
  assert.match(problems.join('\n'), /loading\.vue: no group/)
  assert.match(problems.join('\n'), /empty\.vue: name is not PascalCase/)
})

test('Button and Tag, the model of the example standard, pass the group check', () => {
  const findings = checkExampleGroups(EXAMPLES).filter(
    (finding) => finding.dir === 'button' || finding.dir === 'tag'
  )
  assert.deepEqual(findings, [])
})

test('the example standard blocks: both switches are on', () => {
  assert.equal(EXAMPLE_GROUPS_BLOCK, true)
  assert.equal(EXAMPLE_STANDARD_BLOCKS, true)
  assert.deepEqual(Object.keys(EXAMPLE_AGGREGATE_STEMS).sort(), [
    'severities',
    'statuses',
    'types',
    'variants'
  ])
})

test('every examples.json in the package passes the group check', () => {
  assert.deepEqual(checkExampleGroups(EXAMPLES), [])
})
