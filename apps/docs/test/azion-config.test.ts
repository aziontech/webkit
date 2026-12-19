import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'

import { FRAME_SHELLS } from '../plugins/routes.ts'

interface Rule {
  criteria: { operator: string; argument: string }[][]
  behaviors: { type: string; attributes?: { value?: string } }[]
}

const config = createRequire(import.meta.url)('../azion.config.cjs') as {
  applications: {
    cache: { name: string; browser: { maxAgeSeconds: number } }[]
    rules: { request: Rule[] }
  }[]
}
const application = config.applications[0]!
const rules = application.rules.request.slice(1)

const matching = (uri: string) =>
  rules.filter((rule) =>
    (rule.criteria[0] ?? []).every(
      ({ operator, argument }) => new RegExp(argument).test(uri) === (operator === 'matches')
    )
  )
const value = (rule: Rule | undefined, type: string) =>
  rule?.behaviors.find((behavior) => behavior.type === type)?.attributes?.value
const browserSeconds = (uri: string) => {
  const name = value(matching(uri)[0], 'set_cache_policy')
  return application.cache.find((item) => item.name === name)?.browser.maxAgeSeconds
}

test('every preview address loads its shared frame page, and only one rule rewrites it', () => {
  for (const shell of FRAME_SHELLS)
    for (const uri of [`${shell}/button/default`, `${shell}/auth/auth-sign-in/login/`, shell]) {
      const found = matching(uri)
      assert.equal(found.length, 1, uri)
      assert.equal(value(found[0], 'rewrite_request'), `${shell}/index.html`, uri)
    }
})

test('a docs page loads its own index.html', () => {
  assert.equal(value(matching('/components/button')[0], 'rewrite_request'), '${uri}/index.html')
  assert.equal(value(matching('/components/button/')[0], 'rewrite_request'), '${uri}index.html')
  assert.equal(value(matching('/demos/console')[0], 'rewrite_request'), '/demos/index.html')
})

test('files that keep their name are checked on each visit, hashed ones are kept a year', () => {
  for (const uri of [
    '/docs.js',
    '/docs.css',
    '/first-paint.css',
    '/',
    '/components/button',
    '/demos/console'
  ])
    assert.equal(browserSeconds(uri), 0, uri)
  assert.equal(browserSeconds('/_app/vue-AbCd1234.js'), 31536000)
})
