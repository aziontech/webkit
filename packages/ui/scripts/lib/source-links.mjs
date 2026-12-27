import { posix } from 'node:path'

import { mapLinks } from './anchors.mjs'

const SHIPPED = /^(?:skills|rules|agents)\//

export function sourceLinks(md, file, { pages = {}, repoUrl, exists = () => true }) {
  return mapLinks(md, (href) => {
    if (/^(?:[a-z]+:|#|\/)/i.test(href)) return href
    const [path, hash] = href.split('#')
    const target = posix.normalize(posix.join(posix.dirname(file), path))
    const tail = hash ? `#${hash}` : ''
    if (pages[target]) return `./${pages[target]}${tail}`
    if (SHIPPED.test(target) && exists(target)) return `../../${target}${tail}`
    return `${repoUrl}/${target}${tail}`
  })
}

function headings(md) {
  let fence = false
  return String(md)
    .split('\n')
    .flatMap((line, at) => {
      if (/^\s*(?:`{3,}|~{3,})/.test(line)) fence = !fence
      const m = !fence && /^(#{1,6})\s+(?:\d+\.\s+)?(.+)$/.exec(line)
      return m ? [{ at, level: m[1].length, text: m[2] }] : []
    })
}

export function findSection(sources, title) {
  let best = null
  for (const [file, md] of Object.entries(sources)) {
    const all = headings(md)
    all.forEach((head, i) => {
      if (!title.test(head.text)) return
      const end = all.slice(i + 1).find((next) => next.level <= head.level)?.at
      const text = md.split('\n').slice(head.at, end).join('\n').trim()
      const wins =
        !best ||
        (head.level > 1) - (best.level > 1) > 0 ||
        (head.level > 1 === best.level > 1 && text.length > best.text.length)
      if (wins) best = { file, level: head.level, text }
    })
  }
  return best && { file: best.file, text: atLevelTwo(best.text, best.level) }
}

function atLevelTwo(md, level) {
  let fence = false
  return md
    .split('\n')
    .map((line) => {
      if (/^\s*(?:`{3,}|~{3,})/.test(line)) fence = !fence
      const m = !fence && /^(#{1,6})(\s.*)$/.exec(line)
      return m ? '#'.repeat(Math.min(6, m[1].length + 2 - level)) + m[2] : line
    })
    .join('\n')
}
