import { expandQuery, scoreBlock } from '../lib/block-search.js'
import { NOT_AVAILABLE } from '../lib/results.js'
import { hasPhrase, normalize } from '../lib/text.js'

const AREAS = ['app', 'site', 'docs']
const LIMIT = 5

const NO_DEMOS = {
  ok: false,
  available: false,
  reason:
    'This Azion UI version ships no demo index (catalog/demos.json). Use search_blocks and get_block.'
}

const HOW_TO_USE =
  'Each match is a working page of the Azion UI demos: open `base` + `url` to see it, read the ' +
  'guidelines of its `blocks` (get_block), and start the app from the same pages with `starter`, ' +
  'or copy each block with `npx @aziontech/ui add <id>`. A match with a `flow` belongs to a demo ' +
  'flow: read its `guide` (relative to the @aziontech/ui package) and copy every page with its ' +
  '`add` command. `files` are the page sources, relative ' +
  'to `sources` in the @aziontech/ui package and to the created app. `tests` name, by `id`, the ' +
  'agent task (steps by role and name, the same steps as check_page) and the visual suites that ' +
  'cover the route.'

function routeText(route) {
  return normalize([route.title, route.name, route.path].filter(Boolean).join(' '))
}

function scoreRoute(catalog, route, expanded) {
  const blockScores = route.blocks.map(({ id }) => {
    const entry = catalog.blocks?.[id]
    const score = entry ? scoreBlock(id, entry, expanded) : 0
    return id.startsWith('shell/') ? score / 4 : score
  })
  const text = routeText(route)
  const words = expanded.words.filter((word) => hasPhrase(text, word)).length * 40
  const phrase = expanded.q && hasPhrase(text, expanded.q) ? 120 : 0
  return Math.round(Math.max(0, ...blockScores) + words + phrase)
}

function flowOf(index, route) {
  if (!route.flow) return {}
  const flow = (index.flows ?? []).find((entry) => entry.name === route.flow)
  return {
    flow: route.flow,
    ...(flow?.guide ? { guide: `llms/product-ui/demos/${route.flow}.md` } : {}),
    add: `npx @aziontech/ui add flow/${route.flow}`
  }
}

function card(catalog, index, route, score) {
  return {
    path: route.path,
    title: route.title,
    area: route.area,
    url: route.url,
    ...flowOf(index, route),
    blocks: route.blocks.map((block) =>
      catalog.blocks?.[block.id]?.guidelinesSummary
        ? { ...block, guidelines: `blocks/${block.id}/guidelines.md` }
        : block
    ),
    files: route.files,
    tests: route.tests,
    starter: route.starter ?? index.starters?.[route.area],
    ...(score === undefined ? {} : { score })
  }
}

export function searchDemos(catalog, query, { area } = {}) {
  if (!catalog.available) return NOT_AVAILABLE
  const index = catalog.demos?.()
  if (!index?.routes) return NO_DEMOS
  const wanted = AREAS.includes(area) ? area : undefined
  const routes = index.routes.filter((route) => !wanted || route.area === wanted)
  const raw = String(query || '').trim()
  const head = {
    ok: true,
    available: true,
    query: raw,
    base: index.base,
    ...(index.sources ? { sources: index.sources } : {}),
    howToUse: HOW_TO_USE
  }
  if (wanted) head.area = wanted
  if (!raw)
    return {
      ...head,
      count: routes.length,
      matches: routes.map((route) => card(catalog, index, route))
    }
  const expanded = expandQuery(raw)
  const matches = routes
    .map((route) => ({ route, score: scoreRoute(catalog, route, expanded) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.route.path.localeCompare(b.route.path))
    .slice(0, LIMIT)
    .map((entry) => card(catalog, index, entry.route, entry.score))
  return {
    ...head,
    count: matches.length,
    matches,
    hint: matches.length
      ? 'Open the best match, then start from its starter or copy its blocks; check the page you build with check_page.'
      : 'No demo page matches. Find the screen with search_blocks, then get_block.'
  }
}
