import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { TEMPLATES } from '../../src/cli/create.js'
import { parseSurfaces, SURFACES } from '../../src/cli/surfaces.js'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const read = (path) => readFileSync(join(REPO, path), 'utf8')
const rules = readdirSync(join(REPO, 'rules')).filter((file) => file.endsWith('.md'))

function problemOf(text) {
  const list = /^---\nsurfaces: \[([^\]]*)\]\n---\n\n# /.exec(text)?.[1]
  if (list === undefined) return 'starts with no surfaces list'
  return parseSurfaces(list)?.join(', ') === list ? null : `surfaces are not valid: ${list}`
}

test('every consumer rule names the kinds of app it serves', () => {
  const found = rules
    .map((file) => [file, problemOf(read(`rules/${file}`))])
    .filter(([, problem]) => problem)
  assert.deepEqual(found, [])
})

test('the check sees a rule with no list and one with an unknown or unordered kind', () => {
  assert.equal(problemOf('---\nsurfaces: [app, docs]\n---\n\n# Rule\n'), null)
  assert.match(problemOf('# Rule\n'), /no surfaces list/)
  assert.match(problemOf('---\nsurfaces: [console]\n---\n\n# Rule\n'), /not valid/)
  assert.match(problemOf('---\nsurfaces: [docs, app]\n---\n\n# Rule\n'), /not valid/)
})

test('the kinds are the create templates, and the CLI setup page lists what each leaves out', () => {
  assert.deepEqual(Object.keys(TEMPLATES), SURFACES)
  const page = read('packages/ui/docs/toolkit/CLI_SETUP.md')
  for (const surface of SURFACES) {
    const row = page.split('\n').find((line) => line.startsWith(`| \`${surface}\` `)) ?? ''
    const listed = [...row.matchAll(/`(azion-ui-[\w-]+)`/g)].map(([, name]) => `${name}.md`)
    const left = rules.filter((file) => {
      const list = /^surfaces: \[([^\]]*)\]/m.exec(read(`rules/${file}`))?.[1] ?? ''
      return !list.split(', ').includes(surface)
    })
    assert.deepEqual(listed.sort(), left.sort(), `the ${surface} row of the CLI setup page`)
  }
})
