import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { bullets } from '../../scripts/build-catalog.mjs'

test('a bullet wrapped over several lines is kept whole', () => {
  const section = [
    '- A region with nothing to show yet: a chart with no data,',
    '  a panel waiting for a selection.',
    '- One line.',
    '',
    'A paragraph after the list.'
  ].join('\n')
  assert.deepEqual(bullets(section), [
    'A region with nothing to show yet: a chart with no data, a panel waiting for a selection.',
    'One line.'
  ])
})

test('a nested bullet stays its own entry and a blank line ends a bullet', () => {
  const section = ['- Parent:', '  - child one', '  - child two', '', 'loose text'].join('\n')
  assert.deepEqual(bullets(section), ['Parent:', 'child one', 'child two'])
})

test('the built catalog keeps the wrapped empty-state guidance whole', () => {
  const docs = JSON.parse(
    readFileSync(new URL('../../catalog/components/empty-state.json', import.meta.url), 'utf-8')
  )
  for (const key of ['useWhen', 'avoidWhen', 'related']) {
    for (const line of docs[key]) assert.match(line, /[.:)]$/, `${key}: ${line}`)
  }
})
