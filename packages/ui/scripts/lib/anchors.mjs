import { posix } from 'node:path'

const FENCE = /^\s*(?:`{3,}|~{3,})/

export function anchorOf(heading) {
  return String(heading)
    .replace(/^#+\s*/, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-')
}

export function pageAnchors(md) {
  const seen = new Map()
  const out = new Set()
  let fence = false
  for (const line of String(md).split('\n')) {
    if (FENCE.test(line)) fence = !fence
    else if (!fence && /^#{1,6}\s/.test(line)) {
      const base = anchorOf(line)
      const count = seen.get(base) ?? 0
      seen.set(base, count + 1)
      out.add(count ? `${base}-${count}` : base)
    }
    if (!fence) for (const m of line.matchAll(/<a (?:id|name)="([^"]+)"/g)) out.add(m[1])
  }
  return out
}

export function mapLinks(md, fn) {
  let fence = false
  return String(md)
    .split('\n')
    .map((line) => {
      if (FENCE.test(line)) {
        fence = !fence
        return line
      }
      if (fence || !line.includes('](')) return line
      return line
        .split(/(`+[^`]*`+(?!\]\())/)
        .map((part, i) =>
          i % 2
            ? part
            : part.replace(/\]\(([^)\s]+)\)/g, (m, href) => {
                const next = fn(href)
                return next === undefined || next === href ? m : `](${next})`
              })
        )
        .join('')
    })
    .join('\n')
}

const familyOf = (file) => {
  const [top, ...rest] = file.replace(/\.md$/, '').split('/')
  return [top, ...rest.slice(0, top === 'blocks' ? 2 : 1)].join('/')
}

function targetOf(file, href) {
  if (/^[a-z]+:|^\//i.test(href)) return null
  const at = href.indexOf('#')
  if (at < 0 || at === href.length - 1) return null
  const path = href.slice(0, at)
  return {
    page: path ? posix.normalize(posix.join(posix.dirname(file), path)) : file,
    anchor: href.slice(at + 1)
  }
}

export function anchorIndex(files) {
  const anchors = new Map()
  const families = new Map()
  for (const [file, text] of Object.entries(files)) {
    if (!file.endsWith('.md')) continue
    anchors.set(file, pageAnchors(text))
    const family = familyOf(file)
    families.set(family, [...(families.get(family) ?? []), file])
  }
  return { anchors, families }
}

export function resolveAnchors(files) {
  const { anchors, families } = anchorIndex(files)
  const out = { ...files }
  for (const file of anchors.keys())
    out[file] = mapLinks(files[file], (href) => {
      const target = targetOf(file, href)
      if (!target || !anchors.has(target.page) || anchors.get(target.page).has(target.anchor))
        return href
      const holder = families
        .get(familyOf(target.page))
        .find((page) => anchors.get(page).has(target.anchor))
      if (!holder) return href
      return holder === file
        ? `#${target.anchor}`
        : `${posix.relative(posix.dirname(file), holder)}#${target.anchor}`
    })
  return out
}

export function deadAnchors(files, anchorsOutside = () => null) {
  const { anchors } = anchorIndex(files)
  const dead = []
  for (const file of anchors.keys())
    mapLinks(files[file], (href) => {
      const target = targetOf(file, href)
      const known = target && (anchors.get(target.page) ?? anchorsOutside(target.page))
      if (known && !known.has(target.anchor)) dead.push(`${file} → ${href}`)
      return href
    })
  return dead
}
