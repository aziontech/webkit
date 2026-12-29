import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { matchCommand } from '../../../packages/ui/src/components/overlay/command/command-match.ts'
import { buildIndex, navIndex } from '../plugins/content.ts'
import {
  AREA_MENUS,
  AREA_PAGES,
  demoPagePath,
  PLANNED_PAGES,
  VISUAL_CATEGORIES,
  visualCategoryPath
} from '../src/lib/areas.ts'
import { messages } from '../src/lib/i18n.ts'
import { createNav, searchableCards, searchableDemos, siteCards } from '../src/lib/nav-build.ts'
import { searchKeywords } from '../src/lib/search.ts'
import { groupLabel, spacedTitle, tokenGroupTitle } from '../src/lib/words.ts'

const { components, blocks } = buildIndex()

const ranked = (query: string) =>
  components
    .map((item) => ({
      name: item.name,
      score: matchCommand(query, item.title, [
        `/components/${item.name}`,
        ...searchKeywords(item.title, '', item.aliases)
      ]).score
    }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((row) => row.name)

test('a catalog alias reaches its component in the search index', () => {
  const aliases = (name: string) => components.find((item) => item.name === name)?.aliases ?? []
  assert.ok(aliases('dialog').includes('modal'))
  assert.ok(aliases('drawer').includes('sheet'))
  assert.ok(aliases('data-table').includes('datatable'))
})

test('an exact alias ranks above a description that mentions the word', () => {
  assert.equal(ranked('modal')[0], 'dialog')
  assert.equal(ranked('sheet')[0], 'drawer')
  assert.equal(ranked('data table')[0], 'data-table')
  assert.equal(ranked('dialog')[0], 'dialog')
})

test('a component matches on its name and aliases, never only on its description', () => {
  const hits = ranked('table')
  assert.ok(hits.includes('table'))
  assert.ok(hits.includes('data-table'))
  assert.ok(!hits.includes('artifact-canvas'))
  assert.ok(!hits.includes('attribute-editor'))
  assert.deepEqual(searchKeywords('Table', ''), ['Table'])
})

test('no search hint carries a benchmark note meant for reviewers', () => {
  const notes = /Cloudscape|AI Elements|shadcn|Supabase|Vercel|benchmark/
  assert.deepEqual(
    components.filter((item) => notes.test(item.purpose)).map((item) => item.name),
    []
  )
})

test('a block title keeps its acronyms', () => {
  const title = (id: string) => blocks.find((block) => block.id === id)?.title
  assert.equal(title('ai/ai-chat'), 'AI Chat')
  assert.equal(title('settings/settings-api-key'), 'Settings API Key')
  assert.equal(title('account/account-mfa-settings'), 'Account MFA Settings')
  assert.deepEqual(
    blocks.filter((block) => /\b(Ai|Api|Mfa|Dns|Cli|Waf)\b/.test(block.title)).map((b) => b.id),
    []
  )
})

test('an example name reads as words in its heading and in the page outline', () => {
  assert.equal(spacedTitle('FormSubmit'), 'Form Submit')
  assert.equal(spacedTitle('CompactHeaderWithStickyColumn'), 'Compact Header With Sticky Column')
})

test('a group heading spells words out: Background, AI', () => {
  assert.equal(tokenGroupTitle('bg'), 'Background')
  assert.equal(tokenGroupTitle('text'), 'Text')
  assert.equal(groupLabel('ai'), 'AI')
  assert.equal(groupLabel('top-bar'), 'Top Bar')
})

test('every page of the Product UI and Marketing menus is in the docs search', () => {
  const index = navIndex(buildIndex())
  const cards = [
    ...searchableCards(messages, 'product-ui'),
    ...searchableDemos(messages, createNav(index)),
    ...searchableCards(messages, 'marketing'),
    ...siteCards(messages)
  ]
  const paths = cards.map((card) => card.to)
  assert.equal(new Set(paths).size, paths.length, 'a page is listed twice')
  const team = [...PLANNED_PAGES, ...AREA_PAGES.filter((page) => page.team)].map(({ path }) => path)
  for (const path of team) assert.ok(!paths.includes(path), path)
  const menus = [...AREA_MENUS['product-ui'], ...AREA_MENUS.marketing]
  const expected = [
    ...menus.filter((path) => !team.includes(path)),
    ...VISUAL_CATEGORIES.map(({ id }) => visualCategoryPath(id)),
    ...index.demos.filter((flow) => flow.guide).map((flow) => demoPagePath(flow.name))
  ]
  for (const path of expected) assert.ok(paths.includes(path), path)

  const first = (query: string) =>
    cards
      .map((card) => ({
        to: card.to,
        score: matchCommand(query, card.title, searchKeywords(card.title, card.text)).score
      }))
      .sort((a, b) => b.score - a.score)[0]?.to
  assert.equal(first('demos'), '/product-ui/demos')
  assert.equal(first('releases'), '/releases')
  assert.equal(first('product visuals'), '/marketing/assets/product-visuals')

  const search = readFileSync(
    new URL('../src/components/search-command.vue', import.meta.url),
    'utf8'
  )
  assert.match(search, /writtenPages\('product-ui'\)/)
  assert.match(search, /writtenPages\('marketing'\)/)
  assert.match(search, /searchableDemos\(t, nav\)/)
})
