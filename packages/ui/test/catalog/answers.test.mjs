import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  ANSWER_LIMIT,
  answerSize,
  assetsAnswer,
  blockAnswer,
  blocksAnswer,
  boundedAnswer,
  componentAnswer,
  componentsAnswer,
  demosAnswer,
  ERROR_LIMIT,
  generativeAnswer,
  getBestPractices,
  getBlock,
  getImport,
  getUsageExample,
  issuesAnswer,
  listAssets,
  listCategories,
  listComponents,
  listTokens,
  loadCatalogFrom,
  pageCheckAnswer,
  releasesAnswer,
  searchBlocks,
  searchComponents,
  searchDemos,
  suggestComponent,
  whatsNew
} from '../../src/catalog/index.js'

const catalog = loadCatalogFrom(fileURLToPath(new URL('../../catalog.json', import.meta.url)))
const blockIds = Object.keys(catalog.blocks)
const components = listComponents(catalog).components.map(({ name }) => name)
const fits = (answer, name) => {
  assert.ok(answerSize(answer) <= ANSWER_LIMIT, `${name}: ${answerSize(answer)} characters`)
  return answer
}

function pages(key, ask, name) {
  const out = []
  let cursor
  do {
    const answer = fits(ask(cursor), `${name} at ${cursor ?? 0}`)
    assert.ok(answer[key].length, `${name}: an empty page`)
    out.push(...answer[key])
    cursor = answer.nextCursor
  } while (cursor)
  return out
}

function parts(key, ask, name) {
  const first = fits(ask(undefined), name)
  const out = [first[key]]
  for (let part = 2; part <= (first.parts ?? 1); part++)
    out.push(fits(ask(part), `${name}, part ${part}`)[key])
  return out.join('\n')
}

test('the limit is under what an agent shows whole: 50,000 characters', () => {
  assert.ok(ANSWER_LIMIT <= 40_000)
  assert.ok(ERROR_LIMIT <= 11_000)
})

test('every block answers in full under the limit: each variant, file and guideline', () => {
  for (const id of blockIds) {
    const whole = getBlock(catalog, id)
    const first = fits(blockAnswer(catalog, id), id)
    assert.ok(first.guidelines || first.sfc, id)
    for (const key of ['guidelines', 'sfc']) {
      if (!whole[key]) continue
      if (first[key] === undefined) assert.deepEqual(first.omitted, [key], id)
      const read = (part) => blockAnswer(catalog, id, { sections: [key], part })
      assert.equal(parts(key, read, `${id} ${key}`), whole[key])
    }
    assert.deepEqual(
      (first.files ?? []).map(({ file }) => file),
      Object.keys(whole.files ?? {}),
      id
    )
    for (const [file, text] of Object.entries(whole.files ?? {}))
      assert.equal(
        parts('content', (part) => blockAnswer(catalog, id, { file, part }), `${id} ${file}`),
        text
      )
    for (const { name } of whole.variants) {
      fits(blockAnswer(catalog, id, { variant: name }), `${id} ${name}`)
      const sfc = (part) => blockAnswer(catalog, id, { variant: name, sections: ['sfc'], part })
      assert.equal(
        parts('sfc', sfc, `${id} ${name} sfc`),
        getBlock(catalog, id, { variant: name }).sfc
      )
    }
  }
})

test('every component answers under the limit and keeps its API and the names of its examples', () => {
  for (const name of components) {
    const { examples, examplesNote: _note, ...answer } = fits(componentAnswer(catalog, name), name)
    assert.deepEqual(
      examples.map((example) => example.name),
      catalog.examples(name).map((example) => example.name),
      name
    )
    assert.ok(answer.props && answer.allowedClasses, name)
    fits(getBestPractices(catalog, name), `${name} practices`)
    fits(getImport(catalog, name), `${name} import`)
    for (const { stem } of fits(getUsageExample(catalog, name), name).examples ?? [])
      fits(getUsageExample(catalog, name, { example: stem }), `${name} ${stem}`)
  }
})

test('every list pages under the limit and loses nothing', () => {
  const limited = (limit) => (cursor) => componentsAnswer(catalog, { limit, cursor })
  for (const limit of [undefined, 60, 300])
    assert.deepEqual(
      pages('components', limited(limit), `components ${limit}`).map(({ name }) => name),
      components
    )
  for (const kind of Object.keys(catalog.assets))
    assert.deepEqual(
      pages('items', (cursor) => assetsAnswer(catalog, { kind, cursor }), kind),
      listAssets(catalog, { kind }).items
    )
  assert.deepEqual(
    pages('matches', (cursor) => blocksAnswer(catalog, '', { cursor }), 'blocks'),
    searchBlocks(catalog, '').matches
  )
  assert.deepEqual(
    pages('matches', (cursor) => demosAnswer(catalog, '', { cursor }), 'demos'),
    searchDemos(catalog, '').matches
  )
  const items = (releases) =>
    releases.flatMap(({ version, items: notes }) => notes.map(({ text }) => [version, text]))
  assert.deepEqual(
    items(pages('releases', (cursor) => releasesAnswer(catalog, { cursor }), 'releases')),
    items(whatsNew(catalog).releases)
  )
})

test('a long release history pages by note and keeps each note under its version', () => {
  const note = (version, index) => ({ names: [], text: `${version} ${index} ${'x'.repeat(900)}` })
  const releases = ['7.0.0', '6.0.0'].map((version) => ({
    version,
    date: '2027-01-01',
    items: Array.from({ length: 50 }, (_, index) => note(version, index))
  }))
  const long = { available: true, version: '7.0.0', whatsNew: () => ({ releases }) }
  const read = pages('releases', (cursor) => releasesAnswer(long, { cursor }), 'long history')
  const count = (version) =>
    read.filter((r) => r.version === version).flatMap((r) => r.items).length
  assert.deepEqual([count('7.0.0'), count('6.0.0')], [50, 50])
})

test('the generative catalog answers with an index, then the props of the names asked for', () => {
  const index = fits(generativeAnswer(catalog), 'generative index')
  const names = Object.keys(index.components)
  assert.ok(names.length > 20)
  assert.ok(Object.values(index.components).every((entry) => !entry.props && entry.description))
  const seen = {}
  let wanted = names
  while (wanted?.length) {
    const answer = fits(generativeAnswer(catalog, { components: wanted }), 'generative props')
    Object.assign(seen, answer.components)
    wanted = answer.omitted
  }
  assert.deepEqual(Object.keys(seen).sort(), [...names].sort())
  assert.ok(Object.values(seen).every((entry) => entry.props))
  assert.deepEqual(generativeAnswer(catalog, { components: ['Nope'] }).unknown, ['Nope'])
})

test('tokens, categories and searches answer under the limit', () => {
  fits(listCategories(catalog), 'categories')
  const index = fits(listTokens(catalog), 'tokens')
  for (const group of [
    ...Object.keys(catalog.tokens.groups),
    'typography',
    'animations',
    'utilities'
  ])
    fits(listTokens(catalog, { category: group }), `tokens ${group}`)
  assert.ok(index.ok)
  for (const query of ['', 'a', 'table', 'page', 'create', 'settings', 'list']) {
    fits(searchComponents(catalog, query), query)
    fits(suggestComponent(catalog, query || 'table'), query)
    fits(blocksAnswer(catalog, query), query)
    fits(demosAnswer(catalog, query), query)
  }
})

test('a page tree, a list of issues and anything else stay under the limit too', () => {
  const snapshot = Array.from({ length: 4000 }, (_, i) => `- button "Row ${i}"`).join('\n')
  const result = { ok: true, url: 'http://localhost/', title: '', steps: [], errors: [], snapshot }
  assert.equal(
    parts('snapshot', (part) => pageCheckAnswer(result, { part }), 'page tree'),
    snapshot
  )
  const line = { ...result, snapshot: 'x"'.repeat(60_000) }
  const first = fits(pageCheckAnswer(line), 'one long line')
  assert.ok(first.parts > 1)
  assert.equal(pageCheckAnswer(result, { part: 99 }).ok, false)
  const issues = Array.from({ length: 900 }, (_, i) => ({ path: `/${i}`, message: 'x'.repeat(80) }))
  const bounded = fits(issuesAnswer({ ok: false, issues }), 'issues')
  assert.equal(bounded.issueCount, 900)
  assert.ok(answerSize(issuesAnswer({ ok: false, issues }, ERROR_LIMIT)) <= ERROR_LIMIT)
  assert.equal(boundedAnswer({ ok: true, text: 'x'.repeat(ANSWER_LIMIT) }).ok, false)
})

test('the MCP server sends every answer through the limit', () => {
  const source = readFileSync(new URL('../../../ui-mcp/src/server.js', import.meta.url), 'utf8')
  assert.match(source, /JSON\.stringify\(boundedAnswer\(result\)\)/)
  assert.equal(source.match(/JSON\.stringify\(/g).length, 1)
  assert.doesNotMatch(
    source,
    /\b(?:getBlock|getComponent|listComponents|listAssets|searchBlocks|searchDemos|whatsNew|getGenerativeCatalog)\(/
  )
})
