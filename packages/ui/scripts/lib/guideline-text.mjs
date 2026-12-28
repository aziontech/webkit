import { isInternal } from './lean-component-doc.mjs'

const REPO_ONLY =
  /API_V6_GAPS|DECISIONS\.md|PATTERNS\.md|design sample|this repository|\bapps\/(?:demos|docs|visual)\b|\btest\/standards\b|\bdocs\/reviews\b/i
const PENDING_BACKEND =
  /\bAPI v6\b|\bpinned contract\b|\bnot (?:yet )?pinned\b|\bper the review\b|\bto confirm on\b/i
const BACKEND_NOTE = new RegExp(`${PENDING_BACKEND.source}|\\bAPI v\\d+\\b|\\bv6\\b`, 'i')
const RETIRED_LOOK =
  /\(transparent\)|\btransparent\b(?=[^.`]{0,30}`(?:Button|IconButton|CopyButton|Select)`)|\bkind `(?:primary|secondary|outlined?|transparent|text|ghost|danger|destructive)`/i
const APP_SOURCE_PATH = /`src\/[\w./-]+`/g
const NAMES_NOT_COMPONENTS = new Set([
  'AiChatPart',
  'CanvasText',
  'ResizeObserver',
  'ResourceDefinition',
  'RouterView',
  'ToastPlugin'
])
const BLOCK_NAME = /^-\s+`([a-z][a-z-]*\/[a-z][a-z0-9-]*)`/
const BLOCK_HEADING = /^###\s+(?:[A-Z]\.\s+.+?\s+[—–-]\s+.+|Outcomes — through `toast`)$/

const pascal = (name) =>
  name.replace(/(^|-)([a-z0-9])/g, (_, _dash, letter) => letter.toUpperCase())

const excerpt = (text, at) => text.slice(Math.max(0, at - 30), at + 50).trim()

function sectionLines(markdown) {
  let section = ''
  let fenced = false
  return markdown.split('\n').flatMap((text, i) => {
    if (text.startsWith('```')) fenced = !fenced
    if (fenced || text.startsWith('```')) return []
    const heading = /^##\s+(.+?)\s*$/.exec(text)
    if (heading) section = heading[1]
    return [{ line: i + 1, section, text }]
  })
}

/**
 * @param {Record<string, any>} blocks
 * @param {string[]} exportKeys
 * @returns {Set<string>}
 */
function knownNames(blocks, exportKeys) {
  const names = new Set(NAMES_NOT_COMPONENTS)
  for (const key of exportKeys) names.add(pascal(key.replace(/^\.\//, '')))
  for (const block of Object.values(blocks))
    for (const name of [block.name, block.primary, ...(block.variants ?? []).map((v) => v.name)])
      if (name) names.add(name)
  return names
}

export function checkGuidelineText(id, block, known) {
  if (!block.guidelines) return []
  const where = `blocks/${id}/guidelines.md`
  const errors = []
  const lines = sectionLines(block.guidelines)
  const title = lines.find(({ text }) => /^#\s/.test(text))?.text.replace(/^#\s+/, '')
  if (block.name && title !== block.name)
    errors.push(`${where}: the title is "${title}", not the block name "${block.name}"`)

  const code = JSON.stringify([block.sfc, block.files, block.localSources, block.variants])
  const fences = (block.guidelines.match(/^```[\s\S]*?^```/gm) ?? []).join('\n')
  const related = new Set()
  for (const { line, section, text } of lines) {
    const at = `${where}:${line}`
    if (isInternal(text.replace(APP_SOURCE_PATH, '')) || REPO_ONLY.test(text))
      errors.push(
        `${at}: names a decision id or a file that npm does not ship ("${text.slice(0, 80)}")`
      )
    if (BACKEND_NOTE.test(text))
      errors.push(
        `${at}: names an API version or a backend that is still pending ("${excerpt(text, BACKEND_NOTE.exec(text).index)}"): document the block's own data, and keep the note in the contributor docs`
      )
    const look = RETIRED_LOOK.exec(text)
    if (look) errors.push(`${at}: a look is a \`variant\` value: "${excerpt(text, look.index)}"`)
    if (section === 'Building blocks' && /^###\s/.test(text) && !BLOCK_HEADING.test(text))
      errors.push(
        `${at}: "${text}" is not "### A. <Element> — \`Component\`" nor "### Outcomes — through \`toast\`"; a part of a building block takes "####"`
      )
    if (section === "Don't" && /^-\s/.test(text) && !/^-\s+(?:Don't|Never|No)\b/.test(text))
      errors.push(`${at}: a Don't line starts with Don't, Never or No`)
    const link = section === 'Related' ? BLOCK_NAME.exec(text) : null
    if (link && related.has(link[1])) errors.push(`${at}: Related lists \`${link[1]}\` twice`)
    if (link) related.add(link[1])
    if (known)
      for (const [, name] of text.matchAll(/`([A-Z][a-z0-9]+(?:[A-Z][a-z0-9]*)+)`/g))
        if (!known.has(name) && !code.includes(name) && !fences.includes(name))
          errors.push(
            `${at}: \`${name}\` is not a component, a block, a state or a name in the block`
          )
  }
  return errors
}

export function checkBlockMetaText(id, block) {
  const texts = [
    block.summary,
    ...(block.intents ?? []),
    ...(block.variants ?? []).map((v) => v.summary)
  ]
  return texts.filter(Boolean).flatMap((text) => {
    const errors = []
    if (isInternal(text) || REPO_ONLY.test(text))
      errors.push(
        `blocks/${id}/block.json: names a decision id or a file that npm does not ship ("${text.slice(0, 80)}")`
      )
    if (RETIRED_LOOK.test(text))
      errors.push(
        `blocks/${id}/block.json: a look is a \`variant\` value: "${excerpt(text, RETIRED_LOOK.exec(text).index)}"`
      )
    return errors
  })
}

export function checkSourceText(id, block) {
  const sources = Object.entries({ ...block.files, ...block.localSources })
  return sources
    .map(([file, text]) => [file, text, PENDING_BACKEND.exec(text)])
    .filter(([, , note]) => note)
    .map(
      ([file, text, note]) =>
        `blocks/${id}/${file}: names a backend that is still pending ("${excerpt(text, note.index)}")`
    )
}

export function checkGuidelineTexts(blocks, exportKeys) {
  const known = knownNames(blocks, exportKeys)
  return Object.entries(blocks).flatMap(([id, block]) => [
    ...checkGuidelineText(id, block, known),
    ...checkBlockMetaText(id, block),
    ...checkSourceText(id, block)
  ])
}
