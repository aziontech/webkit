import { stripInternal } from './lean-component-doc.mjs'

const MAX = 170
const MIN_CLAUSE = 20

const masked = (text) =>
  text
    .replace(/`[^`]*`/g, (m) => '_'.repeat(m.length))
    .replace(/\([^()]*\)/g, (m) => '_'.repeat(m.length))

export function wholeSentence(text) {
  const flat = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  const end = masked(flat).search(/[.!?](?=\s|$)/)
  return end < 0 ? flat : flat.slice(0, end + 1)
}

function withoutParens(text) {
  const holes = text.replace(/`[^`]*`/g, (m) => '_'.repeat(m.length))
  let out = ''
  let from = 0
  for (const m of holes.matchAll(/\s*\([^()]*\)/g)) {
    out += text.slice(from, m.index)
    from = m.index + m[0].length
  }
  return out + text.slice(from)
}

export function indexLine(text, max = MAX) {
  const close = (line) => (/[.!?]$/.test(line) ? line : `${line}.`)
  const whole = wholeSentence(stripInternal(String(text ?? '')))
  if (!whole) return ''
  if (whole.length <= max) return close(whole)
  const plain = withoutParens(whole)
  if (plain.length <= max) return close(plain)
  const breaks = [...masked(plain).matchAll(/[;:](?=\s)|\s[\u2014\u2013](?=\s)/g)]
    .map((m) => m.index)
    .filter((at) => at >= MIN_CLAUSE)
  const cut = breaks.filter((at) => at <= max).at(-1) ?? breaks[0]
  return close(cut === undefined ? plain : plain.slice(0, cut).trimEnd())
}
