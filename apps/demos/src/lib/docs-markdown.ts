const SKIPPED =
  'script, style, svg, nav, [aria-hidden="true"], [role="tablist"], [role="tooltip"], [hidden]'
const BLOCKS =
  'h1, h2, h3, h4, h5, h6, p, ul, ol, dl, li, table, blockquote, div, section, article, header, [data-slot="code-block"], [data-slot="doc-card"]'

const squash = (text: string) => text.replace(/\s+/g, ' ')

const spaced = (element: Element, text: string) =>
  getComputedStyle(element).display.startsWith('inline') ? text : ` ${text} `

function inline(node: Node): string {
  if (node instanceof Text) return squash(node.data)
  if (!(node instanceof Element) || node.matches(SKIPPED)) return ''
  if (node.matches('a .sr-only')) return ''
  if (node.matches('button')) return node.hasAttribute('aria-expanded') ? inlineChildren(node) : ''
  const text = inlineChildren(node)
  if (!text.trim()) return node.matches('img[alt]') ? (node.getAttribute('alt') ?? '') : text
  if (node instanceof HTMLAnchorElement) return spaced(node, `[${text.trim()}](${node.href})`)
  if (node.matches('code')) return `\`${text.trim()}\``
  if (node.matches('strong, b')) return `**${text.trim()}**`
  if (node.matches('em, i')) return `*${text.trim()}*`
  return spaced(node, text)
}

const inlineChildren = (element: Element) => [...element.childNodes].map(inline).join('')
const textOf = (node: Node) =>
  node instanceof HTMLAnchorElement ? inlineChildren(node) : inline(node)
const line = (element: Element) => squash(inlineChildren(element)).trim()

function codeBlock(element: Element): string {
  const lines = [...element.querySelectorAll('[data-line-code]')].map(
    (item) => item.textContent ?? ''
  )
  return `\`\`\`\n${lines.join('\n')}\n\`\`\``
}

function table(element: Element): string {
  const rows = [...element.querySelectorAll('tr')].map((row) =>
    [...row.children].map((cell) => line(cell).replaceAll('|', String.raw`\|`))
  )
  const [head = [], ...body] = rows
  return [head, head.map(() => '---'), ...body].map((row) => `| ${row.join(' | ')} |`).join('\n')
}

const indent = (text: string, by: string) =>
  text.replace(
    /\n(\n*)/g,
    (_match, blank: string) => `\n${`${by.trimEnd()}\n`.repeat(blank.length)}${by}`
  )

function list(element: Element): string {
  const ordered = element.matches('ol')
  return [...element.children]
    .filter((item) => !item.matches(SKIPPED))
    .map((item, index) => {
      const marker = ordered ? `${index + 1}. ` : '- '
      return marker + indent(blocks(item).join('\n\n'), ' '.repeat(marker.length))
    })
    .join('\n')
}

function blocks(element: Element): string[] {
  const output: string[] = []
  let run = ''
  const flush = () => {
    const text = squash(run).trim()
    if (text) output.push(text)
    run = ''
  }
  for (const node of element.childNodes) {
    if (node instanceof Element && node.matches(SKIPPED)) continue
    if (!(node instanceof Element) || !(node.matches(BLOCKS) || node.querySelector(BLOCKS))) {
      run += inline(node)
      continue
    }
    flush()
    output.push(...block(node))
  }
  flush()
  return output
}

function block(element: Element): string[] {
  const heading = /^H([1-6])$/.exec(element.tagName)
  if (heading)
    return [
      `${'#'.repeat(Number(heading[1]))} ${squash([...element.childNodes].map(textOf).join('')).trim()}`
    ]
  if (element.matches('[data-slot="code-block"]')) return [codeBlock(element)]
  if (element.matches('table')) return [table(element)]
  if (element.matches('ul, ol')) return [list(element)]
  if (element.matches('[data-slot="doc-callout"], [data-slot="doc-prompt"], blockquote'))
    return [`> ${indent(blocks(element).join('\n\n'), '> ')}`]
  if (element.matches('[data-slot="doc-card"]')) {
    const [title = '', ...rest] = [...element.children].map(line).filter(Boolean)
    const link = element instanceof HTMLAnchorElement ? `[${title}](${element.href})` : title
    return [[link, ...rest].join(': ')]
  }
  if (element instanceof HTMLAnchorElement)
    return [`[${blocks(element).join(': ')}](${element.href})`]
  return blocks(element)
}

export const articleMarkdown = (article: Element): string => `${blocks(article).join('\n\n')}\n`

export function openMarkdown(markdown: string) {
  const url = URL.createObjectURL(new Blob([markdown], { type: 'text/plain;charset=utf-8' }))
  globalThis.open(url, '_blank', 'noopener')
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
