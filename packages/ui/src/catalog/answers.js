import { listAssets } from './queries/assets.js'
import { getBlock, searchBlocks } from './queries/blocks.js'
import { getComponent, listComponents } from './queries/components.js'
import { searchDemos } from './queries/demos.js'
import { getGenerativeCatalog } from './queries/generative.js'
import { whatsNew } from './queries/releases.js'

export const ANSWER_LIMIT = 40_000
export const ERROR_LIMIT = 10_000
const NOTE_ROOM = 600

export const answerSize = (value) => JSON.stringify(value)?.length ?? 0

const numberFrom = (value, fallback) => {
  const number = Number.parseInt(value ?? '', 10)
  return Number.isFinite(number) ? number : fallback
}

function fitting(items, room, max = Infinity) {
  let used = 0
  let count = 0
  for (const item of items) {
    used += answerSize(item) + 1
    if (count >= max || (count && used > room)) break
    count++
  }
  return items.slice(0, count)
}

export function pageAnswer(result, key, { cursor, limit } = {}) {
  const items = result?.[key]
  if (!Array.isArray(items)) return result
  const start = Math.max(0, numberFrom(cursor, 0))
  const room = ANSWER_LIMIT - NOTE_ROOM - answerSize({ ...result, [key]: [] })
  const page = fitting(items.slice(start), room, limit)
  const next = start + page.length
  const more = next < items.length
  if (!start && !more) return result
  return {
    ...result,
    cursor: String(start),
    ...(more
      ? {
          nextCursor: String(next),
          more: `${items.length - next} more: call again with cursor "${next}", or narrow the request.`
        }
      : {}),
    [key]: page
  }
}

function splitLine(line, room) {
  const out = []
  for (let at = 0; at < line.length; at += room) out.push(line.slice(at, at + room))
  return out
}

export function textParts(text, room) {
  const parts = []
  let lines = []
  let used = 0
  const size = (line) => answerSize(line) + 2
  const flush = () => {
    if (lines.length) parts.push(lines.join('\n'))
    lines = []
    used = 0
  }
  for (const line of String(text ?? '').split('\n')) {
    const pieces = size(line) > room ? splitLine(line, Math.floor(room / 6)) : [line]
    for (const piece of pieces) {
      if (used + size(piece) > room) flush()
      lines.push(piece)
      used += size(piece)
    }
  }
  flush()
  return parts.length ? parts : ['']
}

export function partAnswer(head, key, text, part, next = head) {
  const whole = { ...head, [key]: text }
  const wanted = numberFrom(part, 1)
  if (answerSize(whole) <= ANSWER_LIMIT && wanted === 1) return whole
  const parts = textParts(text, ANSWER_LIMIT - NOTE_ROOM - answerSize(head))
  if (wanted < 1 || wanted > parts.length)
    return {
      ok: false,
      available: true,
      message: `There is no part ${wanted}: this text has ${parts.length}.`
    }
  return {
    ...(wanted === 1 ? head : next),
    part: wanted,
    parts: parts.length,
    ...(wanted < parts.length
      ? { more: `Call again with part ${wanted + 1} for the rest of \`${key}\`.` }
      : {}),
    [key]: parts[wanted - 1]
  }
}

export const installedPath = (path) => `node_modules/@aziontech/ui/${path}`

export function blockFileList(files) {
  return Object.entries(files ?? {}).map(([file, text]) => ({ file, characters: text.length }))
}

function filesNote(id) {
  return (
    `\`npx @aziontech/ui add ${id}\` copies the block with every file. To read one, call get_block ` +
    `with \`file\`, or open ${installedPath(`blocks/${id}/<file>`)}.`
  )
}

function blockFile(block, file, part) {
  const name = String(file)
    .replace(/^\.?\//, '')
    .replace(`blocks/${block.id}/`, '')
  const text = block.files?.[name]
  if (text === undefined)
    return {
      ok: false,
      available: true,
      id: block.id,
      message: `Block "${block.id}" has no file "${file}".`,
      files: Object.keys(block.files ?? {})
    }
  return partAnswer(
    {
      ok: true,
      available: true,
      id: block.id,
      file: name,
      path: installedPath(`blocks/${block.id}/${name}`)
    },
    'content',
    text,
    part
  )
}

function withoutText({ sfc: _sfc, guidelines: _guidelines, ...rest }) {
  return rest
}

function sectionAnswer(block, key, part) {
  const { id, variant } = block
  const next = { ok: true, available: true, found: true, id, variant }
  return partAnswer(withoutText(block), key, block[key], part, next)
}

export function blockAnswer(catalog, id, { variant, sections, file, part } = {}) {
  const found = getBlock(catalog, id, { variant, sections: file ? ['sfc'] : sections })
  if (!found.found) return found
  if (file) return blockFile(found, file, part)
  const { files, ...rest } = found
  const block = files
    ? { ...rest, files: blockFileList(files), filesNote: filesNote(found.id) }
    : rest
  const keys = ['guidelines', 'sfc'].filter((key) => typeof block[key] === 'string')
  if (!keys.length) return block
  if (keys.length > 1 && answerSize(block) <= ANSWER_LIMIT && numberFrom(part, 1) === 1)
    return block
  const [first, ...others] = keys
  const answer = sectionAnswer(block, first, part)
  return others.length && answer.ok
    ? {
        ...answer,
        omitted: others,
        omittedNote: `Too long for one answer: call get_block again with sections ${JSON.stringify(others)} for the rest.`
      }
    : answer
}

const exampleCard = ({ sfc: _sfc, ...card }) => card
const exampleName = ({ name, title }) => ({ name, title })

export function componentAnswer(catalog, name) {
  const component = getComponent(catalog, name)
  if (!component.examples?.length || answerSize(component) <= ANSWER_LIMIT) return component
  const roomFor = (cards) =>
    ANSWER_LIMIT - NOTE_ROOM - answerSize({ ...component, examples: cards })
  let cards = component.examples.map(exampleCard)
  if (roomFor(cards) < 0) cards = component.examples.map(exampleName)
  const room = roomFor(cards)
  let used = 0
  const examples = component.examples.map((example, index) => {
    used += answerSize(example)
    return used <= room ? example : cards[index]
  })
  return {
    ...component,
    examplesNote: `An example with no \`sfc\` is listed only: get_usage_example({ name: "${component.name}", example: "<name>" }) returns its code.`,
    examples
  }
}

export function componentsAnswer(catalog, { category, surface, cursor, limit } = {}) {
  return pageAnswer(listComponents(catalog, { category, surface }), 'components', { cursor, limit })
}

export function assetsAnswer(catalog, { kind, query, cursor } = {}) {
  return pageAnswer(listAssets(catalog, { kind, query }), 'items', { cursor })
}

export function blocksAnswer(catalog, query, { surface, fragments, cursor } = {}) {
  return pageAnswer(searchBlocks(catalog, query, { surface, fragments }), 'matches', { cursor })
}

export function demosAnswer(catalog, query, { area, cursor } = {}) {
  return pageAnswer(searchDemos(catalog, query, { area }), 'matches', { cursor })
}

export function releasesAnswer(catalog, { name, since, cursor } = {}) {
  const result = whatsNew(catalog, { name, since })
  if (!result.releases) return result
  const entries = result.releases.flatMap(({ items, ...release }) =>
    items.map((item) => ({ release, item }))
  )
  const { entries: page, ...rest } = pageAnswer({ ...result, releases: [], entries }, 'entries', {
    cursor
  })
  const releases = []
  for (const { release, item } of page) {
    const last = releases.at(-1)
    if (last?.version === release.version) last.items.push(item)
    else releases.push({ ...release, items: [item] })
  }
  return { ...rest, releases }
}

const componentNames = (value) => (Array.isArray(value) ? value : []).map(String)

export function generativeAnswer(catalog, { components } = {}) {
  const result = getGenerativeCatalog(catalog)
  if (!result.ok) return result
  const wanted = componentNames(components)
  if (!wanted.length)
    return {
      ...result,
      propsNote:
        'This is the index. Call get_generative_catalog again with `components` (the names you will use) for the props schema of each one.',
      components: Object.fromEntries(
        Object.entries(result.components).map(([name, { props: _props, ...entry }]) => [
          name,
          entry
        ])
      )
    }
  const unknown = wanted.filter((name) => !result.components[name])
  const known = wanted.filter((name) => result.components[name])
  const entries = known.map((name) => [name, result.components[name]])
  const page = fitting(entries, ANSWER_LIMIT - NOTE_ROOM - answerSize({ unknown, wanted }))
  const rest = known.slice(page.length)
  return {
    ok: page.length > 0,
    version: result.version,
    ...(unknown.length ? { unknown } : {}),
    ...(rest.length
      ? { omitted: rest, omittedNote: 'Call again with these names for their props.' }
      : {}),
    components: Object.fromEntries(page)
  }
}

export function issuesAnswer(result, limit = ANSWER_LIMIT) {
  if (!Array.isArray(result?.issues)) return result
  const issues = fitting(result.issues, limit - NOTE_ROOM)
  return issues.length === result.issues.length
    ? result
    : {
        ...result,
        issueCount: result.issues.length,
        more: 'Only the first issues are listed: fix them and check again.',
        issues
      }
}

export function pageCheckAnswer({ snapshot = '', ...result }, { part } = {}) {
  return partAnswer(result, 'snapshot', snapshot, part)
}

export function boundedAnswer(result) {
  const size = answerSize(result)
  if (size <= ANSWER_LIMIT) return result
  return {
    ok: false,
    available: true,
    message: `This answer has ${size} characters, over the ${ANSWER_LIMIT} an answer may have. Ask for less: one name, a query, a section or a part.`
  }
}
