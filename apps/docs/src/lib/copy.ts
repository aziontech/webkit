import { toast } from '@aziontech/ui/toast'
import { copyText as writeClipboard } from '@aziontech/ui/utils/clipboard'

import { messages } from './i18n'
import { cached, keys } from './route-data'
import type { BlockIndexItem, ComponentDoc, ComponentIndexItem, Highlighted, Row } from './types'
import { sentenceTitle } from './words'

function text(html: string): string {
  return html
    .replace(/<code>(.*?)<\/code>/g, '`$1`')
    .replace(/<a [^>]*>(.*?)<\/a>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim()
}

function markdown(html: string): string {
  return text(
    html
      .replace(/<code>([^<]*`[^<]*)<\/code>/g, '`` $1 ``')
      .replace(
        /<a href="\/(?:components|blocks)\/[^"]*">([A-Za-z][\w/-]*)<\/a>/g,
        '<code>$1</code>'
      )
      .replace(/<a [^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g, '[$2]($1)')
      .replace(/<\/?strong>/g, '**')
      .replace(/<\/?em>/g, '*')
  )
}

function exampleMarkdown(title: string, summary: string, code: string, depth: number): string {
  const heading = `${'#'.repeat(depth)} ${title}`
  const lead = summary ? `${markdown(summary)}\n\n` : ''
  const fence = code.includes('```') ? '````' : '```'
  return `${heading}\n\n${lead}${fence}vue\n${code}\n${fence}`
}

function examplesMarkdown(doc: ComponentDoc): string {
  if (!doc.exampleDir) return ''
  const exampleDir = doc.exampleDir
  const withCode = doc.examples.flatMap((example) => {
    const source = cached<Highlighted>(keys.exampleSource(exampleDir, example.file))
    return source ? [{ ...example, code: source.code.replace(/\s+$/, '') }] : []
  })
  if (!withCode.length) return ''
  const grouped = withCode.some((example) => example.group)
  const sections: string[] = ['## Examples']
  let group = ''
  for (const example of withCode) {
    if (grouped && (example.group ?? 'Examples') !== group) {
      group = example.group ?? 'Examples'
      sections.push(`### ${group}`)
    }
    sections.push(
      exampleMarkdown(sentenceTitle(example.name), example.summary, example.code, grouped ? 4 : 3)
    )
  }
  return sections.join('\n\n')
}

function table(rows: Row[], columns: string[]): string {
  if (!rows.length) return ''
  const head = `| ${columns.join(' | ')} |\n| ${columns.map(() => '---').join(' | ')} |`
  const body = rows
    .map(
      (row) => `| ${columns.map((key) => text(row[key] ?? '').replace(/\|/g, '\\|')).join(' | ')} |`
    )
    .join('\n')
  return `${head}\n${body}`
}

const PREVIEW_LINE =
  'Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.'

export function componentMarkdown(item: ComponentIndexItem, doc: ComponentDoc): string {
  const parts = [
    `# ${item.title}`,
    text(doc.purpose),
    ...(item.stability === 'preview' ? [PREVIEW_LINE] : []),
    '```js\n' + `import ${item.title} from '${doc.import}'` + '\n```'
  ]
  if (doc.useWhen.length)
    parts.push('## When to use\n' + doc.useWhen.map((line) => `- ${text(line)}`).join('\n'))
  if (doc.avoidWhen.length)
    parts.push('## When not to use\n' + doc.avoidWhen.map((line) => `- ${text(line)}`).join('\n'))
  if (doc.props.length)
    parts.push('## Props\n' + table(doc.props, ['name', 'type', 'default', 'doc']))
  if (doc.events.length) parts.push('## Events\n' + table(doc.events, ['name', 'payload', 'notes']))
  if (doc.slots.length) parts.push('## Slots\n' + table(doc.slots, ['name', 'scope', 'notes']))
  if (doc.bestPractices.length || doc.avoidPractices.length)
    parts.push(
      '## Best practices\n' +
        [...doc.bestPractices, ...doc.avoidPractices].map((line) => `- ${text(line)}`).join('\n')
    )
  parts.push(examplesMarkdown(doc))
  return parts.filter(Boolean).join('\n\n') + '\n'
}

export function blockMarkdown(
  block: BlockIndexItem,
  summary: string,
  sources: Record<string, Highlighted>
): string {
  const parts = [
    `# ${block.title}`,
    summary,
    ...(block.stability === 'preview' ? [PREVIEW_LINE] : []),
    '```bash\n' + `npx @aziontech/ui add ${block.id}` + '\n```'
  ]
  for (const state of block.states) {
    const source = sources[state.file]
    if (source) parts.push(`## ${state.name}\n\n\`\`\`vue\n${source.code}\n\`\`\``)
  }
  return parts.join('\n\n') + '\n'
}

async function copyText(
  value: string | (() => Promise<string>),
  llms: string | null
): Promise<boolean> {
  let content = ''
  if (llms) {
    try {
      const response = await fetch(llms)
      if (response.ok) content = await response.text()
    } catch {}
  }
  return writeClipboard(content || (typeof value === 'string' ? value : await value()))
}

export async function copyPage(
  value: string | (() => Promise<string>),
  llms: string | null
): Promise<void> {
  if (await copyText(value, llms).catch(() => false)) toast.success(messages.copiedValue)
  else toast.error(messages.copyFailed)
}
