import postcss from 'postcss'
import parseSelectors from 'postcss-selector-parser'

export const FULL_SHEET = '/docs.css'
export const FIRST_PAINT_SHEET = '/first-paint.css'

const CLASS_ATTRIBUTE = /\sclass="([^"]*)"/g
const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }
const ANY_OF = new Set([':is', ':where', ':has', ':host'])

export function classesOf(html) {
  const classes = new Set()
  for (const [, value] of html.matchAll(CLASS_ATTRIBUTE))
    for (const name of value.replace(/&(?:amp|lt|gt|quot|#39);/g, (e) => ENTITIES[e]).split(/\s+/))
      if (name) classes.add(name)
  return classes
}

function canMatch(selector, classes) {
  return selector.nodes.every((node) => {
    if (node.type === 'class') return classes.has(node.value)
    if (node.type === 'pseudo' && ANY_OF.has(node.value) && node.nodes.length)
      return node.nodes.some((inner) => canMatch(inner, classes))
    return true
  })
}

export function firstPaintCss(css, classes) {
  const root = postcss.parse(css)
  root.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && rule.parent.name.endsWith('keyframes')) return
    if (!rule.selector.includes('.')) return
    const { nodes } = parseSelectors().astSync(rule.selector)
    const kept = nodes.filter((selector) => canMatch(selector, classes))
    if (!kept.length) rule.remove()
    else if (kept.length < nodes.length) rule.selector = kept.map(String).join(',')
  })
  const prune = (node) => {
    for (const child of [...(node.nodes ?? [])]) prune(child)
    if (node.type === 'atrule' && node.nodes?.length === 0) node.remove()
  }
  prune(root)
  return root.toString()
}

export function linkFirstPaint(template) {
  const link = `href="${FULL_SHEET}"`
  if (template.split(link).length !== 2)
    throw new Error(`index.html must link ${FULL_SHEET} exactly once`)
  return template.replace(link, `href="${FIRST_PAINT_SHEET}"`)
}
