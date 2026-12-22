const SKIP = '[data-slot="citation"],[aria-hidden="true"]'
const CODE = 'pre,[data-slot="code-block"],[data-slot="streaming-response-pending-code"]'
const SPACED = 'p,h1,h2,h3,h4,h5,h6,ul,ol,table,blockquote'
const LINE = 'div,li,tr,dt,dd,section,article,figure'

function breakLine(text: string, lines: number): string {
  const kept = text.replace(/[ \t]+$/, '')
  const ended = kept.length - kept.replace(/\n+$/, '').length
  return kept ? kept + '\n'.repeat(Math.max(0, lines - ended)) : ''
}

const plain = (node: Node): string => (node.textContent ?? '').replaceAll('\u00a0', ' ')

function codeOf(node: Element): string {
  const lines = Array.from(node.querySelectorAll('[data-line-code]'))
  return lines.length ? lines.map((line) => plain(line).trimEnd()).join('\n') : plain(node)
}

function linesAround(node: Element): number {
  if (node.matches(SPACED)) return node.parentElement?.closest('li') ? 1 : 2
  return node.matches(LINE) ? 1 : 0
}

function appendText(text: string, node: Text): string {
  const data = plain(node)
  const atStart = !text || text.endsWith('\n')
  if (!data.trim()) return atStart ? text : text + data
  return text + (atStart ? data.replace(/^[ \n](?!\s)/, '') : data)
}

function append(text: string, node: Node): string {
  if (node instanceof Text) return appendText(text, node)
  if (!(node instanceof Element) || node.matches(SKIP)) return text
  if (node.matches('br')) return `${text}\n`
  if (node.matches(CODE)) return breakLine(breakLine(text, 2) + codeOf(node), 2)
  const lines = linesAround(node)
  const start = lines ? breakLine(text, lines) : text
  if (node.matches('tr')) {
    const cells = Array.from(node.children, (cell) => append('', cell).replace(/\s+/g, ' ').trim())
    return breakLine(start + cells.join('\t'), 1)
  }
  const end = Array.from(node.childNodes).reduce(append, start)
  return lines ? breakLine(end, lines) : end
}

export function contentText(root: Element | null): string {
  if (!root) return ''
  const responses = Array.from(root.querySelectorAll('[data-slot="streaming-response"]'))
  return (responses.length ? responses : [root])
    .map((node) => append('', node).trim())
    .filter(Boolean)
    .join('\n\n')
}
