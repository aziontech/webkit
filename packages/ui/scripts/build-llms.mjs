#!/usr/bin/env node

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, posix, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { loadManifest as loadIconManifest } from '../../icons/scripts/lib/icons-manifest.mjs'

import { parseSpecFile } from '../../../contributing/hooks/lib/spec.mjs'
import { hydratePart } from '../src/catalog/catalog.js'
import { anchorOf, resolveAnchors } from './lib/anchors.mjs'
import { composableExports } from './lib/composable-docs.mjs'
import { compoundParts } from './lib/compound-parts.mjs'
import { demoPages, demosIndexLine } from './lib/demo-pages.mjs'
import { buildDemosIndex } from './lib/demos-index.mjs'
import { indexLine, wholeSentence } from './lib/index-line.mjs'
import {
  apiNames,
  cleanProse,
  commonMistakes,
  isTemplateLine,
  leanSection,
  stripInternal,
  tagClassFact
} from './lib/lean-component-doc.mjs'
import { sentenceTitle } from './lib/sentence-title.mjs'
import { findSection, sourceLinks } from './lib/source-links.mjs'
import { expandType, typeLiterals } from './lib/type-literals.mjs'
import { WHATS_NEW_LINE, whatsNewPages } from './lib/whats-new.mjs'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const PKG_ROOT = resolve(SCRIPT_DIR, '..')
const REPO_ROOT = resolve(PKG_ROOT, '../..')
const OUT_DIR = resolve(PKG_ROOT, 'llms')
const CATALOG_PATH = resolve(PKG_ROOT, 'catalog.json')
const SPECS_DIR = resolve(REPO_ROOT, '.specs')

export const FULL_BUDGETS = {
  'llms-full.txt': 2_980_000,
  'llms-full-site.txt': 790_000
}

const SPEC_SECTIONS = [
  'Sub-components',
  'v-model',
  'Schema mapping',
  'ui options',
  'States',
  'Accessibility (WCAG 2.2 AA)',
  'Right-to-left',
  'Internationalization',
  'Responsive'
]

const PAGE_ONLY_SECTIONS = ['Right-to-left', 'Internationalization', 'Responsive']

const CATEGORY_TITLES = {
  action: 'Actions',
  ai: 'AI',
  chart: 'Charts',
  code: 'Code',
  content: 'Content',
  data: 'Data',
  docs: 'Documentation',
  feedback: 'Feedback',
  input: 'Inputs',
  layout: 'Layout',
  marketing: 'Marketing',
  navigation: 'Navigation',
  overlay: 'Overlay',
  section: 'Website sections'
}

function stripComments(text) {
  let out = String(text ?? '')
  let prev
  do {
    prev = out
    out = out.replace(/<!--[\s\S]*?-->/g, '')
  } while (out !== prev)
  return out
}

function stripFrontmatter(text) {
  return String(text).replace(/^---\n[\s\S]*?\n---\n/, '')
}

function readRepo(rel) {
  const abs = resolve(REPO_ROOT, rel)
  return existsSync(abs) ? stripFrontmatter(readFileSync(abs, 'utf-8')) : null
}

function headingSection(md, pattern) {
  if (!md) return null
  const lines = md.split('\n')
  const start = lines.findIndex((l) => /^#{1,6}\s/.test(l) && pattern.test(l))
  if (start === -1) return null
  const level = lines[start].match(/^#+/)[0].length
  let end = lines.length
  let fence = false
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) fence = !fence
    if (fence) continue
    const m = lines[i].match(/^(#+)\s/)
    if (m && m[1].length <= level) {
      end = i
      break
    }
  }
  return lines.slice(start, end).join('\n').trim()
}

function withoutTitle(md) {
  return String(md)
    .replace(/^\s*#\s[^\n]*\n/, '')
    .trim()
}

function demote(md, by = 1) {
  let fence = false
  return String(md)
    .split('\n')
    .map((line) => {
      if (/^\s*```/.test(line)) fence = !fence
      if (fence || !/^#{1,5}\s/.test(line)) return line
      return '#'.repeat(by) + line
    })
    .join('\n')
}

function cell(text) {
  return String(text ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\n+/g, ' ')
    .trim()
}

function table(headers, rows) {
  return [
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)
  ].join('\n')
}

function code(text, lang = 'vue') {
  const body = String(text ?? '').replace(/\s+$/, '')
  const fence = body.includes('```') ? '````' : '```'
  return `${fence}${lang}\n${body}\n${fence}`
}

function bullets(list) {
  return list.map((b) => `- ${b}`).join('\n')
}

function firstSentence(text) {
  const t = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  const m = t.match(/^(.+?[.!?])(\s|$)/)
  const s = m ? m[1] : t
  return s.length > 220 ? `${s.slice(0, 217).trimEnd()}…` : s
}

function titleOf(name) {
  return name
    .split(/[-/]/)
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ')
}

function binding(name) {
  return name
    .split('/')
    .pop()
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('')
}

const REPO_URL = 'https://github.com/aziontech/webkit/blob/main'
export const SITE_URL = 'https://design.azion.run'

const GENERATIVE_UI_PAGES = [
  ['controlled', 'The model calls a tool and your app draws its own component with the result.'],
  ['trees', 'The JSON tree a model writes, and what GenerativeView does with each node.'],
  ['catalog', 'Which components and props a model may use, and how to narrow them for one app.'],
  ['actions', 'Why a tree is untrusted, what never runs, and how an action meets your allow-list.'],
  ['chat', 'The render_ui convention in the chat blocks, and the MCP tools a model writes with.'],
  ['a2ui', 'Read A2UI 1.0 views through an adapter, and offer the Azion UI catalog to an agent.']
]

const DOC_PAGE_LINKS = {
  'SURFACES.md': 'surfaces.md',
  'GENERATIVE_UI.md': 'generative-ui.md',
  'AI.md': `${SITE_URL}/ai`,
  ...Object.fromEntries(
    GENERATIVE_UI_PAGES.map(([slug]) => [`generative-ui/${slug}.md`, `generative-ui-${slug}.md`])
  )
}

function docPage(file) {
  const md = readRepo(`packages/ui/docs/${file}`) ?? ''
  return md.replace(/\]\((\.{1,2}\/[^)#\s]+)(#[^)\s]*)?\)/g, (m, target, hash = '') => {
    const resolved = posix.normalize(posix.join(posix.dirname(file), target))
    const page = DOC_PAGE_LINKS[resolved]
    return page ? `](${page}${hash})` : m
  })
}

function mapProse(md, fn) {
  return String(md)
    .split(/(^\s*```[^\n]*\n[\s\S]*?^\s*```[^\n]*$)/m)
    .map((chunk, i) =>
      i % 2
        ? chunk
        : chunk
            .split(/(`[^`\n]*`)/)
            .map((part, j) => (j % 2 ? part : fn(part)))
            .join('')
    )
    .join('')
}

export function specLinks(md, names) {
  return mapProse(md, (chunk) => proseSpecLinks(chunk, names))
}

function apiJson(api, names) {
  const linked = {}
  for (const [key, value] of Object.entries(api)) {
    linked[key] =
      key === 'examples'
        ? value.map(({ sfc, ...x }) => x)
        : JSON.parse(specLinks(JSON.stringify(value), names))
  }
  const clean = cleanProse(linked)
  const text = JSON.stringify(clean, null, 1)
  return `${text.length > PAGE_LIMITS.limit ? JSON.stringify(clean) : text}\n`
}

function proseSpecLinks(md, names) {
  return md.replace(
    /\]\((?!https?:|#|mailto:|\/|components\/|blocks\/|foundations\/)([^)\s]+)\)/g,
    (m, target) => {
      const [path, hash = ''] = target.split('#')
      const resolved = posix.normalize(posix.join('.specs', path))
      const spec = resolved.match(/^\.specs\/([a-z0-9-]+)\.md$/)
      if (spec && names.has(spec[1])) return `](${spec[1]}.md${hash ? `#${hash}` : ''})`
      const api = path.match(/^([a-z0-9-]+)\.json$/)
      if (api && names.has(api[1])) return m
      const split = path.match(/^([a-z0-9-]+)\/(?:api|examples(?:-\d+)?)\.md$/)
      if (split && names.has(split[1])) return m
      if (/^\.\.\/(foundations|blocks)\/[^/].*\.md$/.test(path)) return m
      if (resolved.startsWith('..')) return m
      if (/^(?:skills|rules)\//.test(resolved) && existsSync(resolve(REPO_ROOT, resolved)))
        return `](../../${resolved}${hash ? `#${hash}` : ''})`
      return `](${REPO_URL}/${resolved}${hash ? `#${hash}` : ''})`
    }
  )
}

function link(from, to) {
  return posix.relative(posix.dirname(from), to)
}

function namesOnly(md) {
  return String(md).replace(
    /\[([^\]]+)\]\((?!https?:|components\/|blocks\/|foundations\/)[^)\s]+\.(?:md|json)(?:#[^)\s]*)?\)/g,
    '$1'
  )
}

function partNames(md, heading, more) {
  let fence = false
  const lines = String(md).split('\n')
  const start = lines.findIndex((l) => l.trim() === heading)
  if (start === -1) return md
  let end = lines.length
  const parts = []
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) fence = !fence
    if (fence) continue
    if (/^#{1,2}\s/.test(lines[i])) {
      end = i
      break
    }
    const h = lines[i].match(/^###\s+(.+)$/)
    if (h) parts.push(h[1].trim())
  }
  if (!parts.length) return md
  return [...lines.slice(0, start + 1), '', bullets(parts), '', more, '', ...lines.slice(end)].join(
    '\n'
  )
}

const tableCells = (line) =>
  line
    .replace(/\\\|/g, '\u0000')
    .split('|')
    .slice(1, -1)
    .map((c) => c.trim().replace(/\u0000/g, '\\|'))

function compactTables(md) {
  let fence = false
  let required = -1
  return String(md)
    .split('\n')
    .map((line) => {
      if (/^\s*```/.test(line)) fence = !fence
      if (fence || !/^\|.*\|\s*$/.test(line)) {
        required = -1
        return line
      }
      let cells = tableCells(line)
      if (required === -1 && cells.some((c) => c === 'Required'))
        required = cells.indexOf('Required')
      if (required > 0) {
        const flag = cells[required]
        cells = cells.filter((_, i) => i !== required)
        const last = cells.length - 1
        if (flag === 'Required' && cells[last] === 'JSDoc') cells[last] = 'Description'
        else if (/^(?:true|yes|✓|\*\*yes\*\*)$/i.test(flag ?? ''))
          cells[last] = `**Required.** ${cells[last]}`
      }
      const row = cells.every((c) => /^:?-+:?$/.test(c))
        ? cells.map((c) => c.replace(/-+/, '---'))
        : cells
      return `| ${row.join(' | ')} |`
    })
    .join('\n')
}

function sectionAsNames(md, heading, more) {
  const lines = String(md).split('\n')
  const start = lines.findIndex((l) => l.trim() === heading)
  if (start === -1) return md
  const out = lines.slice(0, start + 1)
  let fence = false
  let cut = false
  let afterCode = false
  let i = start + 1
  for (; i < lines.length; i++) {
    if (!fence && /^#{1,2}\s/.test(lines[i])) break
    if (/^\s*```/.test(lines[i])) {
      if (!fence && /:\s*$/.test(out.at(-1) ?? '')) out.pop()
      else if (!fence && !out.at(-1)?.trim() && /:\s*$/.test(out.at(-2) ?? '')) out.splice(-2)
      fence = !fence
      afterCode = !fence
      cut = true
      continue
    }
    if (fence) continue
    if (afterCode && lines[i].trim()) {
      afterCode = false
      if (/^Then\b/.test(lines[i])) continue
    }
    if (/^\|/.test(lines[i])) {
      const rows = []
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(tableCells(lines[i++]))
      i--
      const [head, , ...body] = rows
      out.push(`${head[0]}: ${body.map((r) => r[0]).join(', ')}.`)
      cut = true
      continue
    }
    out.push(lines[i])
  }
  if (cut) out.push('', more, '')
  return [...out, ...lines.slice(i)].join('\n')
}

function firstSentences(md, keep = () => false) {
  let fence = false
  return String(md)
    .split('\n')
    .map((line) => {
      if (/^\s*```/.test(line)) fence = !fence
      const m = !fence && line.match(/^- (.+)$/)
      return m && !keep(line) ? `- ${firstSentence(m[1])}` : line
    })
    .join('\n')
}

function leadSentences(text, count) {
  const t = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  const parts = t.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) ?? [t]
  if (parts.length <= count) return t
  const lead = parts.slice(0, count).join('').trim()
  return lead.length > 440 ? firstSentence(lead) : lead
}

function mapSection(md, heading, fn) {
  const lines = String(md).split('\n')
  const start = lines.findIndex((l) => l.trim() === heading)
  if (start === -1) return md
  let fence = false
  let end = lines.length
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) fence = !fence
    if (!fence && /^#{1,2}\s/.test(lines[i])) {
      end = i
      break
    }
  }
  const body = fn(lines.slice(start + 1, end).join('\n')).trim()
  return [...lines.slice(0, start + 1), '', body, '', ...lines.slice(end)].join('\n')
}

const handsToApp = (line) => HANDS_TO_APP.test(line)

function relatedNames(list) {
  return `${list.map((r) => r.split(/\s+[\u2014\u2013-]\s+|:\s/)[0].trim()).join(', ')}.`
}

function bulletNames(body) {
  const items = body
    .split('\n')
    .map((l) => l.match(/^- (.+)$/)?.[1])
    .filter(Boolean)
  return items.length ? relatedNames(items) : body
}

function compactGuidelines(md, more) {
  let out = md
  for (const heading of ['## States', '## Accessibility']) {
    out = mapSection(out, heading, (body) => firstSentences(body, handsToApp))
  }
  out = mapSection(out, '## Related', bulletNames)
  out = mapSection(out, '## Copy', () => more)
  return out
}

function compactSpecSection(heading, text) {
  if (heading === 'Sub-components') return firstSentences(text)
  if (heading === 'States')
    return firstSentences(
      text
        .split('\n')
        .filter((line) => !isTemplateLine(line))
        .join('\n'),
      handsToApp
    )
  if (heading === 'Accessibility (WCAG 2.2 AA)') {
    return firstSentences(withoutBuiltInGuarantees(text), handsToApp)
  }
  return text
}

const BUILT_IN_GUARANTEE = /^- (?:Visible focus|Contrast|Touch target|`motion-reduce:)/
const HANDS_TO_APP = /consumer|the app|should|must/i

function withoutBuiltInGuarantees(md) {
  const lines = String(md).split('\n')
  const out = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (isTemplateLine(line)) continue
    if (!BUILT_IN_GUARANTEE.test(line)) {
      out.push(line)
      continue
    }
    let end = i + 1
    while (end < lines.length && /^\s+\S/.test(lines[end])) end++
    const bullet = lines.slice(i, end).join('\n')
    if (HANDS_TO_APP.test(bullet)) out.push(bullet)
    i = end - 1
  }
  return out.join('\n')
}

function loadCatalog() {
  return catalogView(JSON.parse(readFileSync(CATALOG_PATH, 'utf-8')), (file) =>
    JSON.parse(readFileSync(resolve(PKG_ROOT, file), 'utf-8'))
  )
}

const readSourceFile = (file) => readFileSync(resolve(PKG_ROOT, file), 'utf-8').replace(/\n$/, '')

export function catalogView(catalog, readPart) {
  const part = (file) => hydratePart(readPart(file), readSourceFile)
  const imports = Object.fromEntries(
    Object.entries(catalog.imports).map(([name, e]) => {
      const { docsFile, ...meta } = e
      return [name, docsFile ? { ...meta, ...part(docsFile) } : meta]
    })
  )
  const { valuesFile, ...tokens } = catalog.tokens || {}
  return {
    ...catalog,
    ...(valuesFile ? { tokens: { ...tokens, values: readPart(valuesFile).values } } : {}),
    imports,
    block(id) {
      const { file, ...meta } = catalog.blocks[id]
      return file ? { ...meta, ...part(file) } : meta
    },
    assetItems(kind) {
      const meta = catalog.assets?.[kind]
      if (!meta) return []
      return meta.file ? part(meta.file).items || [] : meta.items || []
    },
    examples(name) {
      const e = catalog.imports[name]
      if (!e) return []
      return e.examplesFile ? part(e.examplesFile).examples || [] : e.examples || []
    }
  }
}

function getSection(body, heading) {
  const lines = body.split('\n')
  let fence = false
  let start = -1
  let end = lines.length
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(?:```|~~~)/.test(lines[i])) fence = !fence
    if (fence || !/^##\s+/.test(lines[i])) continue
    if (start !== -1) {
      end = i
      break
    }
    if (lines[i].replace(/^##\s+/, '').trim() === heading) start = i + 1
  }
  return start === -1 ? null : lines.slice(start, end).join('\n').trim()
}

function specSections(name) {
  const file = resolve(SPECS_DIR, `${name}.md`)
  if (!existsSync(file)) return {}
  const { body } = parseSpecFile(file)
  const out = {}
  for (const heading of SPEC_SECTIONS) {
    const text = stripComments(getSection(body, heading) ?? '').trim()
    if (text && text !== '_none_') out[heading] = text
  }
  const usage = stripComments(getSection(body, 'Usage') ?? '').trim()
  if (usage) out.Usage = usage
  return out
}

const ASSET_PAGES = {
  illustrations: 'illustrations',
  diagrams: 'diagrams',
  brandMarks: 'brand-marks',
  productVisuals: 'product-visuals',
  scenes: 'scenes',
  backdrops: 'backdrops',
  icons: 'icons'
}

export function assetPagePath(kind) {
  return `foundations/${ASSET_PAGES[kind] ?? kind}.md`
}

function assetUsage(kind) {
  if (kind === 'illustrations')
    return code(
      '<script setup>\n  import Illustration from \'@aziontech/ui/illustration\'\n</script>\n\n<template>\n  <Illustration name="ddos-protection" />\n</template>'
    )
  if (kind === 'diagrams')
    return code(
      '<script setup>\n  import Diagram from \'@aziontech/ui/diagram\'\n</script>\n\n<template>\n  <Diagram name="cache" />\n</template>'
    )
  if (kind === 'brandMarks')
    return code(
      "<script setup>\n  import Marquee from '@aziontech/ui/marquee'\n</script>\n\n<template>\n  <Marquee :marks=\"['itau', 'magalu', 'netshoes']\" />\n</template>"
    )
  if (kind === 'productVisuals')
    return code(
      '<script setup>\n  import ConsoleMockup from \'@aziontech/ui/console-mockup\'\n</script>\n\n<template>\n  <ConsoleMockup name="waf-threat" />\n  <ConsoleMockup name="waf-threat" motion="still" />\n</template>'
    )
  if (kind === 'scenes')
    return code(
      '<script setup>\n  import ConsoleApplicationScene from \'@aziontech/ui/assets/console-application-scene\'\n</script>\n\n<template>\n  <ConsoleApplicationScene tab="rules-engine" active />\n</template>'
    )
  if (kind === 'backdrops')
    return code(
      "<script setup>\n  import Texture from '@aziontech/ui/texture'\n  import NetworkMap from '@aziontech/ui/network-map'\n</script>\n\n<template>\n  <Texture variant=\"dots\" />\n  <NetworkMap />\n</template>"
    )
  if (kind === 'icons')
    return code(
      '<script setup>\n  import \'@aziontech/icons\'\n  import Button from \'@aziontech/ui/button\'\n</script>\n\n<template>\n  <i class="az az-firewall" aria-hidden="true"></i>\n  <i class="az az-trash" aria-hidden="true"></i>\n  <i class="az-color az-react" aria-hidden="true"></i>\n  <Button icon="az az-plus">Create</Button>\n</template>'
    )
  return ''
}

function iconTables(items) {
  const { groups } = loadIconManifest()
  const out = []
  for (const [group, { title, summary, categories }] of Object.entries(groups)) {
    out.push(`### ${title}\n\n${summary}`)
    for (const [category, { title: heading }] of Object.entries(categories)) {
      const rows = items.filter((i) => i.group === group && i.category === category)
      if (!rows.length) continue
      const product = group === 'azion' && ['product', 'feature'].includes(category)
      out.push(
        `#### ${title} · ${heading}`,
        table(
          ['Class', ...(product ? ['Product'] : []), 'Stands for', 'Keywords'],
          rows.map((i) => [
            `\`${i.class}\``,
            ...(product ? [i.product ?? ''] : []),
            i.label ?? '',
            (i.keywords || []).join(', ')
          ])
        )
      )
    }
  }
  return out.join('\n\n')
}

function assetRows(kind, items) {
  if (kind === 'illustrations')
    return table(
      ['Name', 'Canvas', 'Draws', 'Status'],
      items.map((i) => [
        `\`${i.name}\``,
        i.canvas ?? '',
        i.label ?? '',
        i.replacedBy ? `Deprecated: use the product visual \`${i.replacedBy}\`.` : 'Deprecated.'
      ])
    )
  if (kind === 'icons') return iconTables(items)
  if (kind === 'productVisuals')
    return table(
      ['Name', 'Category', 'Product', 'Type'],
      items.map((i) => [`\`${i.name}\``, i.category ?? '', i.product ?? '', i.type ?? ''])
    )
  if (kind === 'scenes' || kind === 'backdrops')
    return table(
      ['Name', 'Component', 'Description'],
      items.map((i) => [
        `\`${i.name}\``,
        `\`${i.component}\`${i.variant ? ` (\`variant="${i.variant}"\`)` : ''}`,
        i.label ?? ''
      ])
    )
  if (kind === 'brandMarks')
    return table(
      ['Name', 'Description', 'Drawn as'],
      items.map((i) => [
        `\`${i.name}\``,
        i.label ?? '',
        `${i.wordmark ? 'Text wordmark' : 'Mark'}${i.client ? ' (client, Azion team only)' : ''}${i.partner ? ' (partner, Azion team only)' : ''}${i.recognition ? ' (recognition, Azion team only)' : ''}`
      ])
    )
  return table(
    ['Name', 'Description'],
    items.map((i) => [`\`${i.name}\``, i.label ?? ''])
  )
}

function assetPages(catalog) {
  const names = new Set(componentNames(catalog))
  return Object.entries(catalog.assets || {}).map(([kind, meta]) => {
    const path = assetPagePath(kind)
    const items = catalog.assetItems(kind)
    const usedBy = (meta.usedBy || []).map((n) =>
      names.has(n) ? `[${binding(n)}](${link(path, `components/${n}.md`)})` : `\`${n}\``
    )
    const intro = [
      meta.summary.slice(wholeSentence(meta.summary).length).trim(),
      `${items.length} names. These are the only values the components accept. ${meta.unknown} The MCP tool \`list_assets({ kind: "${kind}" })\` returns the same list (with a \`query\` to filter), and \`catalog.json#assets.${kind}\` points at it as data.`,
      usedBy.length ? `Used by: ${usedBy.join(', ')}.` : ''
    ]
    return {
      slug: ASSET_PAGES[kind] ?? kind,
      title: meta.title,
      summary: wholeSentence(meta.summary),
      compact: [
        ...intro,
        `## Names\n\n${items.map((i) => `\`${i.class ?? i.name}\`${i.deprecated ? (i.replacedBy ? ` (deprecated, use \`${i.replacedBy}\`)` : ' (deprecated)') : ''}`).join(' · ')}\n\nDescriptions${kind === 'icons' ? ', groups and keywords' : ''}: [${path}](${path.split('/').pop()}).`
      ],
      body: [...intro, '## Usage', assetUsage(kind), '## Names', assetRows(kind, items)]
    }
  })
}

function assetSection(catalog, name, path) {
  const kinds = Object.entries(catalog.assets || {}).filter(([, meta]) =>
    (meta.usedBy || []).includes(name)
  )
  if (!kinds.length) return []
  return [
    '## Assets',
    '',
    bullets(
      kinds.map(
        ([kind, meta]) =>
          `${meta.title}: every valid name is in [${assetPagePath(kind).split('/').pop()}](${link(path, assetPagePath(kind))}) (MCP \`list_assets({ kind: "${kind}" })\`). ${meta.unknown}`
      )
    ),
    ''
  ]
}

function allowedClasses(e) {
  return e.styleSeam
    ? 'Built to be personalized (style seam): any class is accepted on the tag.'
    : 'Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.'
}

function hasOwnPage(e) {
  return e.kind === 'component' || (e.kind === 'subcomponent' && Boolean(e.purpose))
}

function componentNames(catalog) {
  return Object.keys(catalog.imports)
    .filter((n) => hasOwnPage(catalog.imports[n]))
    .sort()
}

export function undocumentedExports(catalog, files) {
  const missing = []
  const page = (n) => files[`components/${n}.md`]
  const listed = (n, on) => Boolean(page(on)?.includes(`@aziontech/ui/${n}`))
  for (const [n, e] of Object.entries(catalog.imports)) {
    if (!['component', 'subcomponent', 'root'].includes(e.kind)) continue
    const barrel = /\/index\.(ts|js)$/.test(e.target || '')
    if (hasOwnPage(e)) {
      if (!page(n)) missing.push(`${n} (${e.kind}): no components/${n}.md`)
    } else if (e.kind === 'subcomponent' && barrel) {
      missing.push(`${n}: a compound (${e.target}) classified as a sub-component of ${e.parent}`)
    } else if (e.kind === 'subcomponent' && !listed(n, e.parent)) {
      missing.push(`${n}: not listed on components/${e.parent}.md`)
    } else if (e.kind === 'root' && !listed(n, e.rootOf)) {
      missing.push(`${n}: not listed on components/${e.rootOf}.md`)
    }
  }
  return missing.sort()
}

const PREVIEW_FACT =
  'Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.'

const DESCRIPTION_MAX = 220

const CHANNEL_NAMES = {
  app: 'Vue app',
  chat: 'Generative UI',
  docs: 'docs pages (MDX)',
  site: 'site pages (page JSON)'
}

function availableFact({ channels = [], category }) {
  const listed = new Set(category === 'section' ? [...channels, 'site'] : channels)
  if (!listed.size) return null
  const ways = Object.keys(CHANNEL_NAMES).filter((way) => way === 'app' || listed.has(way))
  return `Available in: ${ways.map((way) => CHANNEL_NAMES[way]).join(', ')}`
}

function componentApi(catalog, name) {
  const e = catalog.imports[name]
  return {
    name,
    binding: binding(name),
    import: e.import,
    treeShakeableImport: e.treeShakeableImport ?? e.import,
    category: e.category ?? null,
    surface: e.surface ?? null,
    structure: e.structure ?? null,
    compoundRoot: e.compoundRoot ?? false,
    subcomponents: e.subcomponents ?? [],
    purpose: e.purpose ?? null,
    setup: e.setup ?? null,
    useWhen: e.useWhen ?? [],
    avoidWhen: e.avoidWhen ?? [],
    related: e.related ?? [],
    bestPractices: e.bestPractices ?? [],
    props: e.props ?? [],
    events: e.events ?? [],
    slots: e.slots ?? [],
    styleSeam: e.styleSeam === true,
    ...(e.stability === 'preview' ? { stability: 'preview' } : {}),
    assets: Object.entries(catalog.assets || {})
      .filter(([, meta]) => (meta.usedBy || []).includes(name))
      .map(([kind]) => ({ kind, page: assetPagePath(kind) })),
    examples: catalog.examples(name).map((x) => ({
      name: x.name,
      title: x.title ?? sentenceTitle(x.name),
      ...(x.group ? { group: x.group } : {}),
      summary: x.summary ?? '',
      file: x.file,
      sfc: x.sfc
    })),
    docs: `components/${name}.md`
  }
}

const EXAMPLES_LEAD = 'Each example ships in `@aziontech/ui`: open its file for the code.'
const COMPACT_EXAMPLE_MAX_CHARS = 8000

function exampleGroups(examples) {
  if (!examples.some((x) => x.group)) return [{ group: null, examples }]
  const groups = new Map()
  for (const x of examples) {
    const group = x.group || ''
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group).push(x)
  }
  return [...groups].map(([group, list]) => ({ group, examples: list }))
}

function exampleEntry(x, depth, inline) {
  const out = [`${'#'.repeat(depth)} ${x.title}`, '']
  if (x.summary) out.push(x.summary, '')
  out.push(inline ? code(x.sfc) : `File: \`${x.file}\``, '')
  return out
}

function exampleSection(api, name, { full, inline }) {
  const out = ['## Examples', '']
  if (!full) {
    const first =
      api.examples.find((x) => x.sfc && x.sfc.length <= COMPACT_EXAMPLE_MAX_CHARS) ??
      api.examples[0]
    out.push(`### ${first.title}`, '')
    if (first.summary) out.push(first.summary, '')
    out.push(code(first.sfc), '')
    if (api.examples.length > 1)
      out.push(
        `${api.examples.length - 1} more example(s) in [components/${name}.md](components/${name}.md).`,
        ''
      )
    return out
  }
  if (!inline) out.push(EXAMPLES_LEAD, '')
  for (const { group, examples } of exampleGroups(api.examples)) {
    if (group) out.push(`### ${group}`, '')
    for (const x of examples) out.push(...exampleEntry(x, group ? 4 : 3, inline))
  }
  return out
}

const LEAN_HEADINGS = { 'Accessibility (WCAG 2.2 AA)': 'Accessibility' }
const LEAN_SPEC_ORDER = [
  'Schema mapping',
  'ui options',
  'v-model',
  'States',
  'Accessibility (WCAG 2.2 AA)',
  'Right-to-left',
  'Responsive',
  'Internationalization'
]
export const PAGE_LIMITS = {
  target: 20_000,
  limit: 40_000,
  siteTarget: 40_000,
  site: 48_000,
  indexTarget: 30_000,
  index: 50_000,
  split: 48_000
}
const COMPONENT_API_SECTIONS = ['Schema mapping', 'ui options', 'Assets']
const PURPOSE_LEAD_MAX = 900
const PURPOSE_LEAD_SHORT = 400
const CONTENTS_AT = PAGE_LIMITS.target

let literalCache
function literals() {
  literalCache ??= typeLiterals(resolve(PKG_ROOT, 'src'))
  return literalCache
}

function frontmatter(fields) {
  const value = (v) => (/^[A-Za-z0-9][\w./:#-]*$/.test(v) ? v : JSON.stringify(v))
  return [
    '---',
    ...Object.entries(fields)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${value(String(v))}`),
    '---'
  ].join('\n')
}

function propsTable(props, skip = new Set()) {
  const rows = props.filter((p) => !skip.has(p.name))
  if (!rows.length) return ''
  return table(
    ['Prop', 'Type', 'Default', 'Description'],
    rows.map((p) => [
      `\`${p.name}\``,
      `\`${expandType(p.type, literals())}\``,
      p.default && p.default !== '—' ? `\`${p.default}\`` : '',
      String(p.required) === 'true' ? `**Required.** ${p.doc ?? ''}`.trim() : (p.doc ?? '')
    ])
  )
}

function eventsTable(events) {
  if (!events?.length) return ''
  return table(
    ['Event', 'Payload', 'Notes'],
    events.map((e) => [`\`${e.name}\``, e.payload ? `\`${e.payload}\`` : '', e.notes])
  )
}

function slotsTable(slots) {
  if (!slots?.length) return ''
  return table(
    ['Slot', 'Scope', 'Notes'],
    slots.map((s) => [`\`${s.name}\``, s.scope, s.notes])
  )
}

function specChunks(md) {
  const chunks = []
  let current = null
  let fence = false
  let gap = false
  for (const line of String(md ?? '').split('\n')) {
    const fenceLine = /^\s*```/.test(line)
    if (fence) {
      current.lines.push(line)
      if (fenceLine) fence = false
      continue
    }
    if (!line.trim()) {
      gap = true
      if (current) current.lines.push(line)
      continue
    }
    const continues = current && (current.bullet ? /^\s+\S/.test(line) : !gap && !/^- /.test(line))
    if (continues) current.lines.push(line)
    else {
      current = { bullet: /^- /.test(line), lines: [line] }
      chunks.push(current)
    }
    if (fenceLine) fence = true
    gap = false
  }
  return chunks.map((c) => ({ ...c, text: c.lines.join('\n').trim() })).filter((c) => c.text)
}

function chunkFor(chunk, sub, title) {
  const head = chunk.text.slice(0, 160)
  return (
    head.includes(`\`${sub}/${sub}.vue\``) ||
    head.includes(`\`${sub}.vue\``) ||
    new RegExp(`^- \`${title.replace('.', '\\.')}\``).test(head)
  )
}

function chunkProse(chunk, hasProps) {
  const [first, ...rest] = chunk.text.split('\n')
  const lead = first.replace(/^- `[^`]+`\s*(?:\([^)]*\))?\s*(?:[:—]\s*|-\s+)?/, '')
  const body = rest.map((l) => l.replace(/^ {2}/, ''))
  const kept = hasProps ? body.filter((l) => !/^\s*\|/.test(l)) : body
  return [lead, ...kept]
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function partSections(catalog, name, api, specSub) {
  const parts = compoundParts(PKG_ROOT, catalog.imports[name].target)
  const chunks = specChunks(specSub)
  const used = new Set()
  const sections = []
  for (const sub of api.subcomponents) {
    const subName = sub.split('/').pop()
    const e = catalog.imports[subName] ?? {}
    const key = parts.get(subName)
    const title = key ? `${api.binding}.${key}` : binding(subName)
    const out = [`### ${title}`, '']
    const companion = parts.size && !key
    out.push(
      `Import: \`import ${binding(subName)} from '${sub}'\`${companion ? ' (companion part: import it on its own, it is not attached to the compound)' : ''}`,
      ''
    )
    const hasProps = Boolean(e.props?.length)
    const prose = chunks
      .map((c, i) => [c, i])
      .filter(([c]) => chunkFor(c, subName, title))
      .map(([c, i]) => {
        used.add(i)
        return chunkProse(c, hasProps)
      })
      .filter(Boolean)
    if (prose.length) out.push(prose.join('\n\n'), '')
    if (hasOwnPage(e)) {
      out.push(`Full page: [${subName}.md](${subName}.md)`, '')
    } else {
      for (const t of [propsTable(e.props ?? []), eventsTable(e.events), slotsTable(e.slots)])
        if (t) out.push(t, '')
    }
    sections.push(out)
  }
  const titles = new Set(sections.map((out) => out[0].replace(/^### /, '')))
  const general = chunks
    .filter((c, i) => {
      if (used.has(i)) return false
      const m = c.text.match(/^#{3,4} `?([\w.]+)`?(?: (?:props|events|slots))?\s*$/m)
      return !(m && c.text.trimStart().startsWith('#') && titles.has(m[1]))
    })
    .map((c) => c.text)
  return { general, sections }
}

function relatedLinks(api, names, path) {
  return api.related.map((r) =>
    r.replace(/^`?([a-z0-9-]+)`?/, (m, n) =>
      names.has(n) ? `[${n}](${link(path, `components/${n}.md`)})` : m
    )
  )
}

function apiSection(catalog, name, api, spec) {
  const e = catalog.imports[name]
  const models = new Set(spec['v-model'] ? (e.models ?? []) : [])
  const out = []
  const props = propsTable(api.props, models)
  if (props) {
    out.push('### Props', '', props, '')
    if (models.size)
      out.push(
        `Two-way values (${[...models].map((m) => `\`${m === 'modelValue' ? 'v-model' : `v-model:${m}`}\``).join(', ')}) are in [v-model](#v-model).`,
        ''
      )
  }
  const events = eventsTable(api.events)
  if (events) out.push('### Events', '', events, '')
  const slots = slotsTable(api.slots)
  if (slots) out.push('### Slots', '', slots, '')
  if (!api.subcomponents.length) return { main: out, parts: [] }
  const { general, sections } = partSections(catalog, name, api, spec['Sub-components'])
  const intro = general.length ? [general.join('\n\n'), ''] : []
  return { main: out, intro, parts: sections }
}

function mistakeParts(catalog, name, api) {
  const parts = compoundParts(PKG_ROOT, catalog.imports[name].target)
  return api.subcomponents.map((sub) => {
    const subName = sub.split('/').pop()
    const key = parts.get(subName)
    return [subName, key ? `${api.binding}.${key}` : binding(subName)]
  })
}

function headingsOf(md) {
  const set = new Set()
  let fence = false
  for (const line of String(md).split('\n')) {
    if (/^\s*```/.test(line)) fence = !fence
    const m = !fence && line.match(/^#{2,4}\s+(.+)$/)
    if (m) set.add(m[1].trim().toLowerCase())
  }
  return set
}

function dropUnpublishedSee(md) {
  const headings = headingsOf(md)
  return String(md)
    .split(/(^\s*```[^\n]*\n[\s\S]*?^\s*```[^\n]*$)/m)
    .map((chunk, i) =>
      i % 2
        ? chunk
        : chunk.replace(/\s*\(see ([^()\n]+?)\)/g, (m, what) => {
            const target = what
              .replace(/^(?:the |its |§\s*)/, '')
              .replace(/[`*]/g, '')
              .replace(/\s+(?:section|below|above)$/, '')
              .trim()
              .toLowerCase()
            if (/\]\((?!https?:)[^)]+\.md/.test(what)) return m
            return headings.has(target) ? m : ''
          })
    )
    .join('')
}

function tidy(text) {
  return (
    String(text)
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd() + '\n'
  )
}

function contentsLine(sections) {
  return `On this page: ${sections.map(([h]) => `[${h}](#${anchorOf(h)})`).join(' · ')}`
}

function fullComponentPage(catalog, name, { inline = true } = {}) {
  const api = componentApi(catalog, name)
  const spec = specSections(name)
  const path = `components/${name}.md`
  const names = new Set(componentNames(catalog))
  const head = [
    frontmatter({
      title: titleOf(name),
      description: indexLine(api.purpose, DESCRIPTION_MAX),
      import: api.import,
      structure: api.structure,
      stability: api.stability ?? 'ga',
      url: catalog.imports[name].parent
        ? `${SITE_URL}/components/${catalog.imports[name].parent}#${name}`
        : `${SITE_URL}/components/${name}`,
      md_url: `${SITE_URL}/components/${name}.md`,
      json_url: `${SITE_URL}/components/${name}.json`
    }),
    '',
    `# ${titleOf(name)}`,
    ''
  ]
  let { lead, rest: overview } = purposeLead(api.purpose)
  const leadAt = head.length
  if (lead) head.push(`> ${lead}`, '')
  const facts = []
  if (api.treeShakeableImport !== api.import) {
    facts.push(`Import (dot notation): \`import ${api.binding} from '${api.import}'\``)
    facts.push(
      `Root only (tree-shakeable): \`import ${binding(api.treeShakeableImport.split('/').pop())} from '${api.treeShakeableImport}'\``
    )
  } else {
    facts.push(`Import: \`import ${api.binding} from '${api.import}'\``)
  }
  facts.push(tagClassFact(api.styleSeam))
  const available = availableFact(catalog.imports[name])
  if (available) facts.push(available)
  if (api.stability === 'preview') facts.push(PREVIEW_FACT)
  facts.push(`API as JSON: [${name}.json](${name}.json)`)
  head.push(bullets(facts), '')
  let overviewMoved = false
  const overviewAt = head.length
  head.push(overview, '')

  const sections = []
  const add = (heading, ...body) => sections.push([heading, body])
  if (spec.Usage) add('Usage', spec.Usage)
  if (api.useWhen.length) add('When to use', bullets(api.useWhen))
  if (api.avoidWhen.length) add('When not to use', bullets(api.avoidWhen))
  if (api.bestPractices.length) add('Do', bullets(api.bestPractices))
  const mistakes = commonMistakes(name, mistakeParts(catalog, name, api))
  if (mistakes.length)
    add(
      'Common mistakes',
      'Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):',
      bullets(mistakes)
    )
  if (api.related.length) add('Related', bullets(relatedLinks(api, names, path)))
  const { main, intro = [], parts } = apiSection(catalog, name, api, spec)
  const apiIndex = sections.length
  if (main.length || parts.length) add('API', ...main, ...intro, ...parts.flat())
  const assets = assetSection(catalog, name, path)
  if (assets.length) add('Assets', ...assets.slice(2))
  if (api.setup) add('Setup', api.setup)
  if (!api.subcomponents.length && spec['Sub-components'])
    add('Sub-components', demote(spec['Sub-components']))
  const stateNames = apiNames([
    api,
    ...api.subcomponents.map((sub) => catalog.imports[sub.split('/').pop()])
  ])
  for (const heading of LEAN_SPEC_ORDER) {
    const text = leanSection[heading]
      ? leanSection[heading](spec[heading], stateNames)
      : spec[heading]
    if (text) add(LEAN_HEADINGS[heading] ?? heading, demote(text))
  }
  const examples = api.examples.length ? exampleSection(api, name, { full: true, inline }) : []
  const exampleBody = examples.slice(2)
  if (examples.length) add('Examples', ...exampleBody)

  let examplesSplit = false
  const render = (list, contents) =>
    finishPage(
      [
        ...head,
        ...(contents ? [contentsLine(list), ''] : []),
        ...list.flatMap(([h, body]) => [`## ${h}`, '', ...body.flatMap((b) => [b, ''])])
      ].join('\n'),
      names
    )
  const plainExamples = examples.length
    ? exampleSection(api, name, { full: true, inline: false }).slice(2)
    : []
  const inlineExamples = examples.length
    ? exampleSection(api, name, { full: true, inline: true }).slice(2)
    : []
  const measure = (list, body) =>
    render(
      list.map(([h, b]) => (h === 'Examples' && !examplesSplit ? [h, body] : [h, b])),
      true
    ).length
  const sized = (list) => measure(list, plainExamples)
  const sizedSite = (list) => measure(list, inlineExamples)
  const extra = {}
  let list = sections
  const apiPath = `components/${name}/api.md`
  const partImports = api.subcomponents.map((sub, i) => [parts[i][0].replace(/^### /, ''), sub])
  let apiRoot = null
  const movedSections = []
  const apiPage = () => {
    const promote = (l) => (/^###+ /.test(l) ? l.slice(1) : l)
    const what = [
      ...(overviewMoved ? ['how it works'] : []),
      ...(apiRoot === true ? ['props, events and slots'] : []),
      ...(apiRoot !== null && parts.length ? ['the API of each part'] : []),
      ...movedSections.map(([h]) => h)
    ].join(', ')
    return withContents(
      finishPage(
        [
          `# ${titleOf(name)} API`,
          '',
          `> The sections of [${titleOf(name)}](${name}.md) this page holds in full: ${what}.`,
          '',
          ...(overviewMoved ? ['## Overview', '', overview, ''] : []),
          ...(apiRoot ? main.map(promote) : []),
          ...(apiRoot === null ? [] : intro),
          ...(apiRoot === null ? [] : parts.flat().map(promote)),
          ...movedSections.flatMap(([h, body]) => [`## ${h}`, '', ...body.flatMap((b) => [b, ''])])
        ].join('\n'),
        names,
        apiPath
      )
    )
  }
  const splitApi = (withRoot) => {
    apiRoot = withRoot
    const rootNames = [
      ['Props', api.props],
      ['Events', api.events],
      ['Slots', api.slots]
    ]
      .filter(([, list]) => list?.length)
      .map(([label, list]) => `- ${label}: ${list.map((x) => `\`${x.name}\``).join(', ')}`)
    const keep = withRoot
      ? [
          `Props, events and slots, with their types and defaults: [${name}/api.md](${name}/api.md).`,
          '',
          ...(rootNames.length ? [rootNames.join('\n'), ''] : [])
        ]
      : main
    const partList = parts.length
      ? [
          '### Parts',
          '',
          ...(withRoot
            ? []
            : [`Props, events and slots of each part: [${name}/api.md](${name}/api.md).`, '']),
          bullets(partImports.map(([title, sub]) => `\`${title}\`: \`${sub}\``)),
          ''
        ]
      : []
    list = list.map(([h, body], i) => (i === apiIndex ? [h, [...keep, ...partList]] : [h, body]))
  }
  if (
    (sized(list) > PAGE_LIMITS.target || sizedSite(list) > PAGE_LIMITS.siteTarget) &&
    examples.length
  ) {
    examplesSplit = true
    const examplesPath = `components/${name}/examples.md`
    const examplesPage = (body) =>
      finishPage(
        [
          `# ${titleOf(name)} examples`,
          '',
          `> Every example of [${titleOf(name)}](${name}.md).`,
          '',
          ...body.map((l) => (/^#{3,4} /.test(l) ? l.slice(1) : l))
        ].join('\n'),
        names,
        examplesPath
      )
    Object.assign(
      extra,
      examplePages(api, name, {
        inline,
        names,
        whole: examplesPage(exampleBody),
        measure: examplesPage(inlineExamples)
      })
    )
    list = list.map(([h, body]) =>
      h === 'Examples'
        ? [
            h,
            [
              `${api.examples.length} examples: ${api.examples.map((x) => x.title).join(', ')}. Each one with its summary and code: [${name}/examples.md](${name}/examples.md).`
            ]
          ]
        : [h, body]
    )
  }
  if (sized(list) > PAGE_LIMITS.target && parts.length) splitApi(false)
  if (sized(list) > PAGE_LIMITS.target && main.length) splitApi(true)
  if (sized(list) > PAGE_LIMITS.target && overview) {
    overviewMoved = true
    head[overviewAt] = `How it works, in full: [${name}/api.md](${name}/api.md#overview).`
  }
  for (const heading of COMPONENT_API_SECTIONS) {
    if (sized(list) <= PAGE_LIMITS.target) break
    const at = list.findIndex(([h]) => h === heading)
    if (at < 0) continue
    movedSections.push(list[at])
    const where = `[${name}/api.md](${name}/api.md#${anchorOf(heading)})`
    list = list.map((entry, i) =>
      i === at ? [heading, [`In full on the API page: ${where}.`]] : entry
    )
  }
  if (sized(list) > PAGE_LIMITS.target) {
    const short = purposeLead(api.purpose, PURPOSE_LEAD_SHORT)
    if (short.rest) {
      ;({ lead, rest: overview } = short)
      overviewMoved = true
      head[leadAt] = `> ${lead}`
      head[overviewAt] = `How it works, in full: [${name}/api.md](${name}/api.md#overview).`
    }
  }
  if (apiRoot !== null || overviewMoved || movedSections.length) extra[apiPath] = apiPage()
  const contents = sized(list) > CONTENTS_AT || sizedSite(list) > CONTENTS_AT
  return { md: render(list, contents), extra }
}

function examplePages(api, name, { inline, names, whole, measure }) {
  const base = `components/${name}/examples`
  if (measure.length <= CODE_PAGE_BUDGET) return { [`${base}.md`]: withContents(whole, measure) }
  const title = titleOf(name)
  const sections = exampleGroups(api.examples).flatMap(({ group, examples }) =>
    examples.map((x) => ({
      title: x.title,
      heading: group ? `${group}: ${x.title}` : x.title,
      lines: (code) => exampleEntry(x, 2, code).slice(2)
    }))
  )
  const chunks = []
  let size = Infinity
  for (const section of sections) {
    const length = section.lines(true).join('\n').length + section.heading.length + 10
    if (size + length > CODE_PAGE_BUDGET - 3_000) {
      chunks.push([])
      size = 0
    }
    chunks.at(-1).push(section)
    size += length
  }
  const page = (path, lines) => finishPage(lines.join('\n'), names, path)
  const out = {
    [`${base}.md`]: page(`${base}.md`, [
      `# ${title} examples`,
      '',
      `> Every example of [${title}](${name}.md), on ${chunks.length} pages.`,
      '',
      bullets(
        chunks.map(
          (chunk, i) =>
            `[Page ${i + 1}](${name}/examples-${i + 1}.md): ${chunk.map((x) => x.title).join(', ')}`
        )
      )
    ])
  }
  chunks.forEach((chunk, i) => {
    const path = `${base}-${i + 1}.md`
    const text = (code) =>
      page(path, [
        `# ${title} examples, page ${i + 1} of ${chunks.length}`,
        '',
        `> Part of [the examples of ${title}](${name}/examples.md).`,
        '',
        ...(code ? [] : [EXAMPLES_LEAD, '']),
        ...chunk.flatMap((x) => [`## ${x.heading}`, '', ...x.lines(code)])
      ])
    out[path] = withContents(text(inline), text(true))
  })
  return out
}

function purposeLead(purpose, max = PURPOSE_LEAD_MAX) {
  const text = String(purpose ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= max) return { lead: text, rest: '' }
  const sentences = []
  let inCode = false
  let depth = 0
  let from = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '`') inCode = !inCode
    else if (!inCode && (ch === '(' || ch === '[')) depth++
    else if (!inCode && (ch === ')' || ch === ']')) depth = Math.max(0, depth - 1)
    else if (!inCode && !depth && /[.!?]/.test(ch) && text[i + 1] === ' ') {
      sentences.push(text.slice(from, i + 1))
      from = i + 1
    }
  }
  if (from < text.length) sentences.push(text.slice(from))
  let lead = ''
  for (const sentence of sentences) {
    if (lead && (lead.length + sentence.length > max * 0.75 || lead.length > 300)) break
    lead += sentence
  }
  lead = lead.trim()
  const rest = text.slice(lead.length).trim()
  if ((lead.match(/`/g) ?? []).length % 2 || !rest) return { lead: text, rest: '' }
  return { lead, rest }
}

function h2s(md) {
  let fence = false
  const out = []
  for (const line of String(md).split('\n')) {
    if (/^\s*```/.test(line)) fence = !fence
    const m = !fence && line.match(/^## (.+)$/)
    if (m) out.push([m[1].trim()])
  }
  return out
}

function withContents(md, measure = md) {
  const headings = h2s(measure)
  if (stripInternal(measure).length <= CONTENTS_AT || headings.length < 3) return md
  const lines = md.split('\n')
  let fence = false
  const at = lines.findIndex((line) => {
    if (/^\s*```/.test(line)) fence = !fence
    return !fence && /^## /.test(line)
  })
  if (at < 0) return md
  return [...lines.slice(0, at), contentsLine(headings), '', ...lines.slice(at)].join('\n')
}

function finishPage(text, names, path) {
  const linked = specLinks(tidy(text), names)
  const page = tidy(compactTables(dropUnpublishedSee(stripInternal(linked))))
  if (!path || posix.dirname(path) === 'components') return page
  return mapProse(page, (chunk) => chunk.replace(/\]\((?![a-z]+:|#|\/)([^)\s]+)\)/g, '](../$1)'))
}

function compactComponentPage(catalog, name) {
  const api = componentApi(catalog, name)
  const spec = specSections(name)
  const out = [`# ${titleOf(name)}`, '']
  if (api.purpose) out.push(`> ${leadSentences(api.purpose, 2)}`, '')
  const facts = [
    `Import: \`import ${binding(api.treeShakeableImport.split('/').pop())} from '${api.treeShakeableImport}'\``,
    `Category: ${api.category ?? '—'} · Surface: ${api.surface ?? '—'} · Structure: ${api.structure ?? '—'}`
  ]
  if (api.treeShakeableImport !== api.import) {
    facts.unshift(`Import (dot notation): \`import ${api.binding} from '${api.import}'\``)
    facts[1] = facts[1].replace(/^Import:/, 'Root only (tree-shakeable):')
  }
  if (api.stability === 'preview') facts.push(PREVIEW_FACT)
  out.push(bullets(facts), '')
  if (api.setup) out.push('## Setup', '', api.setup, '')
  if (api.useWhen.length) out.push('## When to use', '', bullets(api.useWhen), '')
  if (api.bestPractices.length) out.push('## Do', '', bullets(api.bestPractices), '')
  const avoid = [...api.avoidWhen, ...(api.styleSeam ? [allowedClasses(api)] : [])]
  if (avoid.length) out.push('## When not to use', '', bullets(avoid), '')
  if (api.related.length) {
    const names = new Set(componentNames(catalog))
    const related = api.related.map((r) =>
      r.replace(/^`?([a-z0-9-]+)`?/, (m, n) => (names.has(n) ? `\`${n}\`` : m))
    )
    out.push('## Related', '', relatedNames(related), '')
  }
  if (api.props.length) {
    out.push(
      '## Props',
      '',
      table(
        ['Prop', 'Type', 'Default', 'Description'],
        api.props.map((p) => [
          `\`${p.name}\``,
          `\`${p.type}\``,
          p.default && p.default !== '—' ? `\`${p.default}\`` : '',
          String(p.required) === 'true' ? `**Required.** ${p.doc ?? ''}`.trim() : (p.doc ?? '')
        ])
      ),
      ''
    )
  }
  if (api.events.length) out.push('## Events', '', eventsTable(api.events), '')
  if (api.slots.length) out.push('## Slots', '', slotsTable(api.slots), '')
  const path = `components/${name}.md`
  out.push(...assetSection(catalog, name, path))
  if (api.subcomponents.length) {
    out.push('## Sub-component imports', '', bullets(api.subcomponents.map((s) => `\`${s}\``)), '')
  }
  for (const heading of SPEC_SECTIONS) {
    if (!spec[heading] || PAGE_ONLY_SECTIONS.includes(heading)) continue
    out.push(
      `## ${LEAN_HEADINGS[heading] ?? heading}`,
      '',
      demote(compactSpecSection(heading, spec[heading])),
      ''
    )
  }
  if (api.examples.length) {
    out.push(...exampleSection(api, name, { full: false, inline: false }))
  } else if (spec.Usage) {
    out.push('## Usage', '', spec.Usage, '')
  }
  return finishPage(out.join('\n'), new Set(componentNames(catalog)))
}

function componentPage(catalog, name, { full = true, inline = true } = {}) {
  return full ? fullComponentPage(catalog, name, { inline }) : compactComponentPage(catalog, name)
}

const INTENTS_IN_FULL = 8

function compactBlockGuidelines(guidelines, id) {
  const page = `[blocks/${id}.md](blocks/${id}.md)`
  return compactGuidelines(
    sectionAsNames(
      partNames(guidelines, '## Building blocks', `What each part takes: ${page}.`),
      '## Data',
      `What each prop and event does, and the go-live code: ${page}.`
    ),
    `On the block page: ${page}.`
  )
}

const CODE_PAGE_BUDGET = PAGE_LIMITS.split - 2_000

function langOf(file) {
  if (file.endsWith('.vue')) return 'vue'
  if (file.endsWith('.json')) return 'json'
  return 'ts'
}

function blockFiles(p, id) {
  const dir = `blocks/${id}/`
  return [
    { path: p.source, label: p.primary, text: p.sfc },
    ...Object.entries(p.files || {}).map(([file, text]) => ({ path: `${dir}${file}`, text }))
  ]
}

function fileSection(f, dir) {
  return f.label
    ? [`## Code (\`${f.label}\`)`, '', code(f.text), '']
    : [`## \`${f.path.slice(dir.length)}\``, '', code(f.text, langOf(f.path)), '']
}

const fileItem = (f) => `\`${f.path}\`${f.label ? ` (\`${f.label}\`)` : ''}`
const fileName = (f, dir) => `\`${f.path.slice(dir.length)}\`${f.label ? ` (\`${f.label}\`)` : ''}`
const filesLead = (id) =>
  `The code ships in \`@aziontech/ui\`: open each file, or copy the block with \`npx @aziontech/ui add ${id}\`.`

function codePage(title, lead, id, files, inline) {
  const dir = `blocks/${id}/`
  if (!inline)
    return tidy(
      [
        `# ${title}`,
        '',
        `> ${lead}`,
        '',
        '## Files',
        '',
        filesLead(id),
        '',
        bullets(files.map(fileItem))
      ].join('\n')
    )
  const sections = files.map((f) => fileSection(f, dir))
  const text = tidy([`# ${title}`, '', `> ${lead}`, '', ...sections.flat()].join('\n'))
  if (text.length <= CONTENTS_AT || sections.length < 3) return text
  const contents = contentsLine(sections.map(([heading]) => [heading.slice(3)]))
  return tidy([`# ${title}`, '', `> ${lead}`, '', contents, '', ...sections.flat()].join('\n'))
}

function blockCodePages(p, id, inline) {
  const stem = id.split('/').pop()
  const dir = `blocks/${id}/`
  const base = `blocks/${id}/code`
  const files = blockFiles(p, id)
  const lead = `Every file of [${p.name}](../${stem}.md), the block \`get_block("${id}")\` returns.`
  const whole = codePage(`${p.name} code (\`${id}\`)`, lead, id, files, true)
  if (whole.length <= CODE_PAGE_BUDGET)
    return {
      [`${base}.md`]: inline
        ? whole
        : codePage(`${p.name} code (\`${id}\`)`, lead, id, files, false)
    }
  const chunks = []
  let current = []
  let size = 0
  for (const f of files) {
    const length = fileSection(f, dir).join('\n').length
    if (current.length && size + length > CODE_PAGE_BUDGET - 1_000) {
      chunks.push(current)
      current = []
      size = 0
    }
    current.push(f)
    size += length
  }
  chunks.push(current)
  const out = {
    [`${base}.md`]: tidy(
      [
        `# ${p.name} code (\`${id}\`)`,
        '',
        `> Every file of [${p.name}](../${stem}.md), on ${chunks.length} pages; each page holds whole files.`,
        '',
        bullets(
          chunks.map(
            (chunk, i) =>
              `[Page ${i + 1}](code-${i + 1}.md): ${chunk.map((f) => fileName(f, dir)).join(', ')}`
          )
        )
      ].join('\n')
    )
  }
  chunks.forEach((chunk, i) => {
    out[`${base}-${i + 1}.md`] = codePage(
      `${p.name} code, page ${i + 1} of ${chunks.length} (\`${id}\`)`,
      `Part of [the code of ${p.name}](code.md), the block on [${p.name}](../${stem}.md).`,
      id,
      chunk,
      inline
    )
  })
  return out
}

function rebase(md) {
  return mapProse(md, (chunk) =>
    chunk.replace(/\]\((?![a-z]+:|#|\/)(?:\.\/)?([^)\s]+)\)/g, '](../$1)')
  )
}

const FOUNDATION_KEEP_AT = 15_000
const FOUNDATION_STAYS =
  /^## (?:Usage|When to use|When not to use|Do|Don't|Common mistakes|Related)$/

function slugOf(heading) {
  return heading
    .replace(/^#+\s*/, '')
    .replace(/^\d+\.\s*/, '')
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
}

function headingChunks(md, level) {
  const marker = `${'#'.repeat(level)} `
  const chunks = []
  let fence = false
  for (const line of String(md).split('\n')) {
    if (/^\s*```/.test(line)) fence = !fence
    if (!fence && line.startsWith(marker)) chunks.push([line.trim(), []])
    if (!chunks.length) chunks.push(['', []])
    chunks.at(-1)[1].push(line)
  }
  return chunks.map(([heading, lines]) => [heading, lines.join('\n').trim()])
}

function promoteHeadings(md, by) {
  let fence = false
  return String(md)
    .split('\n')
    .map((line) => {
      if (/^\s*```/.test(line)) fence = !fence
      return !fence && /^#{3,6} /.test(line) ? line.slice(by) : line
    })
    .join('\n')
}

function leadParagraph(text) {
  const first = text.split(/\n\s*\n/)[1]?.trim() ?? ''
  if (!first || first.length > 500 || /^(?:[|#>`-]|\d+\.)/.test(first)) return ''
  if (/:$/.test(first) || /\b(?:below|above|table)\b/i.test(first)) return ''
  return `${first}\n\n`
}

function splitFoundation(f) {
  const path = `foundations/${f.slug}.md`
  if (withContents(f.md).length <= PAGE_LIMITS.target) return { [path]: withContents(f.md) }
  let chunks = headingChunks(f.md, 2)
  const join = (list) => tidy(list.map(([, text]) => text).join('\n\n'))
  const pages = {}
  const subpage = (heading, body, depth) => {
    const name = heading.replace(/^#+\s*/, '')
    return withContents(
      tidy(
        rebase(
          [
            `# ${f.title}: ${name}`,
            '',
            `> Part of [${f.title}](${f.slug}.md).`,
            '',
            promoteHeadings(body.split('\n').slice(1).join('\n').trim(), depth)
          ].join('\n')
        )
      )
    )
  }
  const moved = new Set()
  while (withContents(join(chunks)).length > FOUNDATION_KEEP_AT) {
    const pick = chunks
      .filter(([heading]) => heading && !moved.has(heading) && !FOUNDATION_STAYS.test(heading))
      .sort((a, b) => b[1].length - a[1].length)[0]
    if (!pick) break
    const [heading, text] = pick
    moved.add(heading)
    const topic = slugOf(heading)
    let short
    if (text.length > PAGE_LIMITS.target) {
      const parts = headingChunks(text, 3).filter(([h]) => h)
      const links = parts.map(([h, body]) => {
        const sub = `${topic === 'names' ? '' : `${topic}-`}${slugOf(h)}`
        const leaves = headingChunks(body, 4)
        const inner = leaves
          .filter(([x]) => x)
          .map(([x]) => x.replace(/^#+\s*/, '').replace(/^.+ · /, ''))
        if (body.length > PAGE_LIMITS.target && leaves.filter(([x]) => x).length > 1) {
          const leafLinks = leaves
            .filter(([x]) => x)
            .map(([x, leafBody]) => {
              const leafName = x.replace(/^#+\s*/, '').replace(/^.+ · /, '')
              const leaf = `${sub}-${slugOf(leafName)}`
              pages[`foundations/${f.slug}/${leaf}.md`] = subpage(x, leafBody, 3)
              return `[${leafName}](${f.slug}/${leaf}.md)`
            })
          const lead = (leaves.find(([x]) => !x)?.[1] ?? h).split('\n').slice(1).join('\n').trim()
          body = [h, '', lead, '', 'One page per category:', '', bullets(leafLinks)].join('\n')
        }
        pages[`foundations/${f.slug}/${sub}.md`] = subpage(h, body, 2)
        return `[${h.slice(4)}](${f.slug}/${sub}.md)${inner.length ? `: ${inner.join(', ')}` : ''}`
      })
      short = `${heading}\n\n${leadParagraph(text)}One page per group:\n\n${bullets(links)}`
    } else {
      pages[`foundations/${f.slug}/${topic}.md`] = subpage(heading, text, 1)
      const inner = headingChunks(text, 3)
        .filter(([h]) => h)
        .map(([h]) => h.slice(4))
      short = `${heading}\n\n${leadParagraph(text)}On its own page: [${f.slug}/${topic}.md](${f.slug}/${topic}.md).${inner.length ? ` It covers: ${inner.join('; ')}.` : ''}`
    }
    chunks = chunks.map(([h, t]) => (h === heading ? [h, short] : [h, t]))
  }
  pages[path] = withContents(join(chunks))
  return pages
}

const BLOCK_API_STEPS = [
  ['## Building blocks'],
  ['## Copy'],
  ['## Files'],
  ['## Variants'],
  ['## Asked as'],
  ['## Data'],
  ['## Version states'],
  ['## Settings that deploy'],
  ['## Data']
]
const BLOCK_PAGE_SECTIONS = new Set(['## Files', '## Variants', '## Asked as'])

function blockApiSplit(guidelines, id, measure) {
  const stem = id.split('/').pop()
  let chunks = headingChunks(guidelines, 2)
  const moved = new Map()
  const page = new Set()
  const join = (list) => list.map(([, text]) => text).join('\n\n')
  for (const step of BLOCK_API_STEPS) {
    if (measure(join(chunks), page) <= PAGE_LIMITS.target) break
    if (BLOCK_PAGE_SECTIONS.has(step[0])) {
      page.add(step[0])
      continue
    }
    chunks = chunks.map(([heading, text]) => {
      if (!step.includes(heading)) return [heading, text]
      const where = `[${stem}/api.md](${stem}/api.md#${anchorOf(heading)})`
      const full = moved.get(heading) ?? text
      let short = ''
      if (moved.has(heading)) short = ''
      else if (heading === '## Data')
        short = sectionAsNames(
          text,
          heading,
          `Every prop, event and type, with the go-live code: ${where}.`
        )
      else if (heading === '## Building blocks')
        short = partNames(text, heading, `What each part takes: ${where}.`)
      if (!short || short === text) short = `${heading}\n\nIn full on the API page: ${where}.`
      if (short.length >= text.length) return [heading, text]
      moved.set(heading, full)
      return [heading, short.trim()]
    })
  }
  const order = headingChunks(guidelines, 2)
    .filter(([heading]) => moved.has(heading))
    .map(([heading]) => moved.get(heading))
  return { guidelines: moved.size ? join(chunks) : guidelines, api: order, page }
}

function blockVariants(p, id, primary = 'primary (the files below)') {
  return [
    bullets([
      `\`${p.primary}\` — ${primary}`,
      ...(p.variants || []).map((v) => `\`${v.name}\` — ${v.summary || ''}`.trim())
    ]),
    '',
    `Each variant is the same screen in another state: \`get_block("${id}", { variant })\`, or the file under \`blocks/${id}/variants/\`.`,
    ''
  ]
}

function blockPage(catalog, id, { full = true, guidelines: given, moved = new Set() } = {}) {
  const p = catalog.block(id)
  const path = `blocks/${id}.md`
  const stem = id.split('/').pop()
  const names = new Set(componentNames(catalog))
  const out = [`# ${p.name} (\`${id}\`)`, '']
  if (p.summary) {
    const summary = full || !p.guidelines ? p.summary : firstSentence(p.summary)
    out.push(`> ${summary.replace(/\n+/g, ' ')}`, '')
  }
  const facts = [
    `Surface: ${p.surface ?? 'app'}`,
    `Source: \`${p.source}\` in \`@aziontech/ui\``,
    `MCP: \`get_block("${id}")\``
  ]
  if (p.stability === 'preview') facts.push(PREVIEW_FACT)
  if (p.components?.length) {
    facts.push(
      `Components: ${p.components
        .map((c) => {
          const n = c
            .replace(/^@aziontech\/ui\//, '')
            .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
            .toLowerCase()
          if (!names.has(n)) return `\`${c}\``
          return full ? `[${binding(n)}](${link(path, `components/${n}.md`)})` : binding(n)
        })
        .join(', ')}`
    )
  }
  if (p.skills?.length) facts.push(`Skills: ${p.skills.map((s) => `\`${s}\``).join(', ')}`)
  out.push(bullets(facts), '')
  const intents = full ? p.intents : p.intents?.slice(0, INTENTS_IN_FULL)
  const apiLink = (heading) => `[${stem}/api.md](${stem}/api.md#${anchorOf(heading)})`
  if (intents?.length && moved.has('## Asked as'))
    out.push('## Asked as', '', `${intents.length} request phrases: ${apiLink('Asked as')}.`, '')
  else if (intents?.length) out.push('## Asked as', '', intents.join('; '), '')
  if (p.guidelines) {
    const guidelines = given ?? withoutTitle(stripComments(p.guidelines))
    out.push(full ? guidelines : compactBlockGuidelines(guidelines, id), '')
  } else if (p.guidelinesSummary) {
    out.push('## When to use', '', p.guidelinesSummary, '')
  }
  if (p.steps?.length)
    out.push(
      '## Steps',
      '',
      bullets(p.steps.map((s) => (typeof s === 'string' ? s : (s.name ?? JSON.stringify(s))))),
      ''
    )
  const variants = p.variants || []
  if (!full) {
    out.push(
      '## Variants',
      '',
      `\`${p.primary}\` (primary)${variants.map((v) => ` · \`${v.name}\``).join('')}. Code: [blocks/${id}.md](blocks/${id}.md), \`get_block("${id}", { variant })\`.`,
      ''
    )
  } else {
    const codeLink = `[${stem}/code.md](${stem}/code.md)`
    out.push('## Variants', '')
    if (moved.has('## Variants'))
      out.push(
        `\`${p.primary}\` (primary)${variants.map((v) => ` · \`${v.name}\``).join('')}. What each one shows: ${apiLink('Variants')}.`,
        ''
      )
    else out.push(...blockVariants(p, id))
    out.push(
      '## Files',
      '',
      `The code ships in \`@aziontech/ui\`: open each file, copy the block with \`npx @aziontech/ui add ${id}\`, or read every file on ${codeLink}.`,
      ''
    )
    if (!moved.has('## Files')) out.push(bullets(blockFiles(p, id).map(fileItem)), '')
  }
  return (
    out
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd() + '\n'
  )
}

function blockPages(catalog, id, { inline = false } = {}) {
  const p = catalog.block(id)
  const stem = id.split('/').pop()
  const pages = blockCodePages(p, id, inline)
  let main = blockPage(catalog, id)
  if (withContents(main).length > PAGE_LIMITS.target) {
    const original = p.guidelines ? withoutTitle(stripComments(p.guidelines)) : ''
    const { guidelines, api, page } = blockApiSplit(
      original,
      id,
      (g, moved) =>
        withContents(blockPage(catalog, id, { guidelines: p.guidelines ? g : undefined, moved }))
          .length
    )
    main = blockPage(catalog, id, {
      guidelines: p.guidelines ? guidelines : undefined,
      moved: page
    })
    const intents = page.has('## Asked as') ? [`## Asked as\n\n${p.intents.join('; ')}`] : []
    const variants = page.has('## Variants')
      ? [
          ['## Variants', '', ...blockVariants(p, id, 'primary (the files of the block page)')]
            .join('\n')
            .trim()
        ]
      : []
    const sections = [...intents, ...api, ...variants]
    if (sections.length)
      pages[`blocks/${id}/api.md`] = withContents(
        tidy(
          rebase(
            [
              `# ${p.name} API (\`${id}\`)`,
              '',
              `> The sections of [${p.name}](${stem}.md) this page holds in full: ${sections.map((text) => text.split('\n')[0].slice(3)).join(', ')}.`,
              '',
              ...sections.flatMap((text) => [text, ''])
            ].join('\n')
          )
        )
      )
  }
  pages[`blocks/${id}.md`] = withContents(main)
  return pages
}

function composableNames(catalog) {
  return Object.keys(catalog.imports)
    .filter((n) => /^use-[a-z0-9-]+$/.test(n) && /\.ts$/.test(catalog.imports[n].target || ''))
    .sort()
}

export const COMPOSABLE_SUMMARIES = JSON.parse(
  readFileSync(resolve(SCRIPT_DIR, 'lib/composable-summaries.json'), 'utf-8')
)

function composableSummary(name) {
  const summary = COMPOSABLE_SUMMARIES[name]
  if (!summary) throw new Error(`${name} has no line in scripts/lib/composable-summaries.json`)
  return summary
}

function camel(name) {
  return name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
}

function composableOrder(fn, exports) {
  const pascal = fn.charAt(0).toUpperCase() + fn.slice(1)
  const rank = (e) =>
    e.name === fn
      ? 0
      : e.name === `${pascal}Options`
        ? 1
        : e.name === `${pascal}Return`
          ? 2
          : e.kind === 'function'
            ? 3
            : 4
  return exports
    .map((e, i) => ({ e, i }))
    .sort((a, b) => rank(a.e) - rank(b.e) || a.i - b.i)
    .map(({ e }) => e)
}

function membersTable(members) {
  return table(
    ['Field', 'Type', 'Required', 'Description'],
    members.map((m) => [
      `\`${m.readonly ? 'readonly ' : ''}${m.name}\``,
      `\`${m.type}\``,
      m.required ? 'yes' : 'no',
      m.doc || ''
    ])
  )
}

function composableSection(e) {
  const out = []
  if (e.kind === 'function') {
    out.push(`## \`${e.name}\``, '')
    if (e.doc) out.push(e.doc, '')
    out.push(code(e.signature, 'ts'), '')
  } else if (e.kind === 'interface') {
    out.push(`## \`${e.name}${e.generics}\``, '')
    if (e.doc) out.push(e.doc, '')
    if (e.extends.length) out.push(`Extends ${e.extends.map((x) => `\`${x}\``).join(', ')}.`, '')
    if (e.members.length) out.push(membersTable(e.members), '')
  } else if (e.kind === 'type') {
    out.push(`## \`${e.name}${e.generics}\``, '')
    if (e.doc) out.push(e.doc, '')
    if (e.members?.length) out.push(membersTable(e.members), '')
    else out.push(code(`type ${e.name}${e.generics} = ${e.definition}`, 'ts'), '')
  } else if (e.kind === 'const') {
    out.push(`## \`${e.name}\``, '')
    if (e.doc) out.push(e.doc, '')
    if (e.type) out.push(code(`const ${e.name}: ${e.type}`, 'ts'), '')
  }
  return out
}

function composablePage(catalog, name) {
  const entry = catalog.imports[name]
  const parsed = composableExports(PKG_ROOT, entry.target)
  if (!parsed) return null
  const fn = camel(name)
  const exports = composableOrder(fn, parsed.exports)
  const values = exports
    .filter((e) => e.kind === 'function' || e.kind === 'const')
    .map((e) => e.name)
  const types = exports
    .filter((e) => e.kind === 'interface' || e.kind === 'type')
    .map((e) => e.name)
  const imports = [
    values.length ? `import { ${values.join(', ')} } from '${entry.import}'` : null,
    types.length ? `import type { ${types.join(', ')} } from '${entry.import}'` : null
  ].filter(Boolean)
  const out = [
    `# ${fn}`,
    '',
    `> ${composableSummary(name)}`,
    '',
    `Composable \`${entry.import}\`. The signatures and option tables below are read from its typed source.`,
    '',
    code(imports.join('\n'), 'ts'),
    ''
  ]
  const head = out.slice()
  for (const e of exports) out.push(...composableSection(e))
  const pascal = fn.charAt(0).toUpperCase() + fn.slice(1)
  const main = new Set([fn, `${pascal}Options`, `${pascal}Return`])
  const rest = exports.filter((e) => !main.has(e.name))
  const compact = head.slice()
  for (const e of exports.filter((x) => main.has(x.name))) compact.push(...composableSection(e))
  if (rest.length)
    compact.push(
      '## Other exports',
      '',
      `${rest.map((e) => `\`${e.name}\``).join(' · ')}. Signatures and fields: [composables/${name}.md](composables/${name}.md).`,
      ''
    )
  const tidy = (lines) =>
    lines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd() + '\n'
  return {
    compact: tidy(compact),
    fn,
    md:
      out
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trimEnd() + '\n'
  }
}

function tokenList(vars) {
  return vars.map((v) => `\`${v}\``).join(' · ')
}

function groupsTable(groups, keys) {
  return table(
    ['Group', 'Count', 'Tokens'],
    keys.filter((k) => groups[k]).map((k) => [k, String(groups[k].length), tokenList(groups[k])])
  )
}

const breakpointText = (steps) =>
  Object.entries(steps || {})
    .map(([bp, v]) => `${bp}: ${typeof v === 'object' ? Object.values(v).join(' ') : v}`)
    .join(', ')

function semanticTable(values, filter) {
  const rows = Object.entries(values || {}).filter(([, v]) => filter(v))
  if (rows.every(([, v]) => v.type === 'color')) {
    return table(
      ['Token', 'Light', 'Dark', 'Purpose'],
      rows.map(([name, v]) => [`\`${name}\``, `\`${v.light}\``, `\`${v.dark}\``, v.purpose])
    )
  }
  return table(
    ['Token', 'Value', 'Breakpoints', 'Purpose'],
    rows.map(([name, v]) => [
      `\`${name}\``,
      typeof v.value === 'object' ? `\`${v.value['font-size'] ?? ''}\`` : `\`${v.value}\``,
      breakpointText(v.breakpoints),
      v.purpose
    ])
  )
}

const COLOR_GROUPS = [
  'primary',
  'secondary',
  'accent',
  'bg',
  'surface',
  'text',
  'border',
  'ring',
  'success',
  'warning',
  'danger',
  'info',
  'severity',
  'chart',
  'code',
  'illustration',
  'color'
]
const SPACING_GROUPS = [
  'spacing',
  'layout',
  'container',
  'size',
  'width',
  'height',
  'inset',
  'breakpoint'
]

const SOURCE_PAGES = {
  'skills/azion-ui-usage/SKILL.md': 'usage.md',
  'skills/azion-ui-theming-dark-mode/SKILL.md': 'color.md',
  'rules/azion-ui-strings.md': 'internationalization.md',
  'rules/azion-ui-direction.md': 'right-to-left.md'
}

const RULE_PAGES = ['tokens', 'motion', 'accessibility', 'keyboard', 'site-pages']

const FOUNDATION_LINKS = {
  repoUrl: REPO_URL,
  exists: (path) => existsSync(resolve(REPO_ROOT, path)),
  pages: {
    ...SOURCE_PAGES,
    ...Object.fromEntries(RULE_PAGES.map((name) => [`rules/azion-ui-${name}.md`, `${name}.md`]))
  }
}

const readSource = (file) => sourceLinks(readRepo(file) ?? '', file, FOUNDATION_LINKS)

function skillSources(skill) {
  const dir = `skills/${skill}`
  const references = resolve(REPO_ROOT, dir, 'references')
  const names = existsSync(references)
    ? readdirSync(references).filter((name) => name.endsWith('.md'))
    : []
  return Object.fromEntries(
    [`${dir}/SKILL.md`, ...names.sort().map((name) => `${dir}/references/${name}`)].map((file) => [
      file,
      readSource(file)
    ])
  )
}

function skillPart(sources, title) {
  const found = findSection(sources, title)
  if (!found) throw new Error(`no heading ${title} in ${Object.keys(sources)[0]} or its references`)
  return found.text
}

function foundations(catalog) {
  const t = catalog.tokens || { groups: {}, typography: [], animations: [], animationGuide: {} }
  const guidelines = readSource('packages/ui/docs/GUIDELINES.md')
  const layout = skillSources('azion-ui-layout')
  const usage = skillSources('azion-ui-usage')
  const section = (md, re) => demote(headingSection(md, re) ?? '', 0)
  const rule = (name) => withoutTitle(readSource(`rules/${name}.md`))
  const pages = [
    {
      slug: 'tokens',
      title: 'Design tokens',
      summary:
        'Every visual decision comes from a token: the token groups, what to use and what lint blocks.',
      body: [
        withoutTitle(section(guidelines, /^## Foundations/)),
        '## The rule',
        rule('azion-ui-tokens'),
        '## Token groups',
        `${(t.cssVars || []).length} CSS custom properties from \`@aziontech/theme\`, grouped by their first segment. The MCP tool \`list_tokens\` returns the same list.`,
        groupsTable(t.groups, Object.keys(t.groups).sort()),
        '## Semantic tokens',
        `${Object.keys(t.values || {}).length} semantic tokens with their value and a one-line purpose: pick a token by its purpose, never by its value. \`catalog/tokens.json\` holds the same export under \`values\`, and the MCP tool \`list_tokens\` returns it per group or per token.`,
        '### Colours (light and dark)',
        semanticTable(t.values, (v) => v.type === 'color'),
        '### Spacing, layout, shape and layers',
        semanticTable(t.values, (v) => v.type === 'length' || v.type === 'number'),
        '### Utilities',
        'Theme utility classes that stand for a repeated class list. Write the utility, never the list it replaces.',
        table(
          ['Utility', 'Stands for', 'Purpose'],
          Object.entries(t.values || {})
            .filter(([, v]) => v.type === 'utility')
            .map(([name, v]) => [`\`${name}\``, `\`${v.value}\``, v.purpose])
        )
      ]
    },
    {
      slug: 'color',
      title: 'Color',
      summary: 'Semantic color roles, light and dark themes, and the color tokens by group.',
      body: [
        withoutTitle(readSource('skills/azion-ui-theming-dark-mode/SKILL.md')),
        '## Color tokens',
        groupsTable(t.groups, COLOR_GROUPS)
      ]
    },
    {
      slug: 'typography',
      title: 'Typography',
      summary:
        'The generated typography classes: font, size, line height and tracking in one class.',
      body: [
        'Text uses the generated classes from `@aziontech/theme`. Each one bundles font family, size, line height and tracking, so a raw Tailwind size (`text-sm`), `leading-*`, `tracking-*` or a `font-family` is never needed and lint blocks them.',
        '## Classes',
        table(
          ['Class', 'Base size', 'Steps to', 'Purpose'],
          (t.typography || []).map((c) => {
            const v = t.values?.[c]
            return [
              `\`${c}\``,
              v?.value?.['font-size'] ? `\`${v.value['font-size']}\`` : '',
              breakpointText(v?.breakpoints),
              v?.purpose ?? ''
            ]
          })
        ),
        '## Related tokens',
        groupsTable(t.groups, ['font', 'leading', 'tracking', 'line'])
      ]
    },
    {
      slug: 'spacing',
      title: 'Spacing and layout',
      summary: 'Page levels, the six measures, the two rhythm steps and the spacing scale.',
      body: [
        skillPart(layout, /^Three levels/),
        skillPart(layout, /^The measure/),
        skillPart(layout, /^The boundary/),
        skillPart(layout, /^Rhythm/),
        skillPart(layout, /^Every value/),
        skillPart(layout, /^The site frame/),
        skillPart(layout, /^The control cap/),
        '## Spacing and layout tokens',
        groupsTable(t.groups, SPACING_GROUPS)
      ]
    },
    {
      slug: 'motion',
      title: 'Motion',
      summary:
        'The catalogued animate-* utilities, their timing, when to use each, and reduced motion.',
      body: [
        rule('azion-ui-motion'),
        '## Animation utilities',
        table(
          ['Class', 'Value', 'Use when'],
          (t.animations || []).map((n) => [
            `\`animate-${n}\``,
            t.animationGuide?.[n]?.value ? `\`${t.animationGuide[n].value}\`` : '',
            t.animationGuide?.[n]?.useWhen ?? ''
          ])
        ),
        '## Duration and easing tokens',
        groupsTable(t.groups, ['transition', 'ease', 'animate'])
      ]
    },
    {
      slug: 'internationalization',
      title: 'Languages (internationalization)',
      summary:
        'Built-in strings in en, pt-BR and es, the provider, useLocale and locale-aware formatting.',
      body: [
        'Azion UI ships every built-in string in three catalogs: `en` (built into the provider), `pt-BR` and `es` (opt-in entries `@aziontech/ui/locales/pt-BR` and `@aziontech/ui/locales/es`). Wrap the app in `ConfigProvider` with a `locale` and the catalogs it offers (`:catalogs="{ \'pt-BR\': ptBR, es }"`) and every component follows it; `useLocale()` from `@aziontech/ui/use-locale` gives your own code the same `t`, `dir` and `Intl` formatters.',
        skillPart(usage, /^App-level setup/),
        rule('azion-ui-strings')
      ]
    },
    {
      slug: 'right-to-left',
      title: 'Right-to-left',
      summary:
        'Logical sides only, so every screen mirrors under dir="rtl"; what mirrors and what does not.',
      body: [rule('azion-ui-direction')]
    },
    {
      slug: 'devices',
      title: 'Devices',
      summary:
        'Viewport breakpoints for the shell, container queries for the content, touch targets and reflow at 320 px.',
      body: [skillPart(layout, /^Devices/)]
    },
    {
      slug: 'accessibility',
      title: 'Accessibility',
      summary:
        'WCAG 2.2 AA rules every component and screen follows: names, focus, keyboard, contrast, motion.',
      body: [rule('azion-ui-accessibility')]
    },
    {
      slug: 'keyboard',
      title: 'Keyboard',
      summary:
        'The console keyboard contract: focus on open, Esc, Enter and Cmd+Enter, Cmd+S, Cmd+K, /, ?, list keys, and no single-key shortcut while typing.',
      body: [rule('azion-ui-keyboard')],
      compact: [
        section(readSource('rules/azion-ui-keyboard.md'), /^## The contract/),
        "Do, Don't, the Vue samples and what enforces each key, in full: `foundations/keyboard.md`."
      ]
    },
    {
      slug: 'site-pages',
      title: 'Site pages (Web Design Guide)',
      summary:
        'The Web Design Guide, SD-01 to SD-25 (SD-07 headline lines, SD-04 action labels): sections, heroes, line budgets and assets of every Azion web page.',
      body: [rule('azion-ui-site-pages')],
      compact: [
        section(readSource('rules/azion-ui-site-pages.md'), /^## Index/),
        section(readSource('rules/azion-ui-site-pages.md'), /^## Where the content comes from/),
        'Each rule in full, with Incorrect, Correct, Why and Exceptions: `foundations/site-pages.md`.'
      ]
    },
    {
      slug: 'usage',
      title: 'Using Azion UI in an app',
      summary:
        'Start from a block, find a component, import it tree-shakeably, app-level setup and the quality checklist.',
      body: [
        withoutTitle(usage['skills/azion-ui-usage/SKILL.md']),
        withoutTitle(section(guidelines, /^## Part B/))
      ]
    },
    {
      slug: 'surfaces',
      title: 'Surfaces',
      summary:
        'Where one component renders: a Vue app, Generative UI, a docs page in MDX and a site page in JSON, with the kinds of component each surface takes.',
      body: [withoutTitle(docPage('SURFACES.md'))],
      compact: [
        section(docPage('SURFACES.md'), /^## The four surfaces/),
        section(docPage('SURFACES.md'), /^## Which components render where/),
        'The same StatTile on each surface, in full: `foundations/surfaces.md`.'
      ]
    },
    {
      slug: 'generative-ui',
      title: 'Generative UI',
      summary:
        'A model answers with Azion UI components: the controlled, declarative and open-ended levels side by side, when to pick each, and the pages of the section.',
      body: [withoutTitle(docPage('GENERATIVE_UI.md'))],
      compact: [
        section(docPage('GENERATIVE_UI.md'), /^## Three levels/),
        "When to pick each level and the Do and Don't of the section, in full: `foundations/generative-ui.md`. The tree, the catalog, actions, the chat and MCP tools and A2UI each have their own `foundations/generative-ui-*.md` page."
      ]
    },
    ...GENERATIVE_UI_PAGES.map(([slug, summary]) => {
      const md = docPage(`generative-ui/${slug}.md`)
      return {
        slug: `generative-ui-${slug}`,
        title: `Generative UI: ${/^#\s+(.+)$/m.exec(md)?.[1] ?? slug}`,
        summary,
        body: [withoutTitle(md)]
      }
    })
  ]
  pages.push(...assetPages(catalog))
  const render = (p, body) =>
    [`# ${p.title}`, '', `> ${p.summary}`, '', ...body.filter(Boolean).flatMap((b) => [b, ''])]
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd() + '\n'
  return pages.map((p) => ({
    ...p,
    md: render(p, p.body),
    ...(p.compact ? { compact: render(p, p.compact) } : {})
  }))
}

export const GROUP_PAGE = (file, title) => `${file}-${slugOf(title)}.md`

function groupIndex(files, { file, title, lead, groupLead, sections }) {
  const whole = withContents(
    tidy(
      [
        `# ${title}`,
        '',
        `> ${lead}`,
        '',
        ...sections.flatMap((s) => [`## ${s.title}`, '', ...s.entries, ''])
      ].join('\n')
    )
  )
  if (whole.length <= PAGE_LIMITS.target) {
    files[`${file}.md`] = whole
    return sections.map((s) => ({ ...s, href: `${file}.md#${anchorOf(s.title)}` }))
  }
  const out = sections.map((s) => ({ ...s, href: GROUP_PAGE(file, s.title) }))
  for (const s of out)
    files[s.href] = withContents(
      tidy(
        [
          `# ${title}: ${s.title}`,
          '',
          `> Part of [${title}](${file}.md). ${groupLead(s.title)}`,
          '',
          ...s.entries,
          ''
        ].join('\n')
      )
    )
  files[`${file}.md`] = withContents(
    tidy(
      [
        `# ${title}`,
        '',
        `> ${lead}`,
        '',
        ...out.flatMap((s) => [
          `## ${s.title}`,
          '',
          `What each one is for: [${s.href}](${s.href}).`,
          '',
          s.names.join(', '),
          ''
        ])
      ].join('\n')
    )
  )
  return out
}

export function siteLlmsTxt(text) {
  return `${text.replace(/\]\(\.\.\/(skills\/|catalog\.json)/g, '](/$1').trimEnd()}\n`
}

function header(catalog) {
  return [
    `# Azion UI`,
    '',
    `> The Vue 3 design system of Azion (\`${catalog.package}\` ${catalog.azionUiVersion}): components, screen blocks with guidelines, and the design foundations, written for agents that build Azion product, marketing and docs screens.`,
    '',
    'Start every screen from a block (a reviewed, copyable screen), then fill gaps with components. Import each component from its own subpath (`@aziontech/ui/<name>`), style only through tokens, and keep strings in the locale catalogs. These pages are generated from `catalog.json`; agents with MCP get the same data from `@aziontech/ui-mcp` (`search_blocks`, `get_block`, `suggest_component`, `get_component`, `list_assets`). The names a component takes for its artwork (illustrations, diagrams, brand marks, icon classes) are listed in the asset foundation pages below; never guess one from a source file.',
    '',
    `Installed copy: \`node_modules/${catalog.package}/llms/\`. Every component also has a JSON API next to its page (\`components/<name>.json\`).`,
    '',
    `Brand and content (logo use, color, typography, imagery, partners, voice and tone, messaging, writing style) are not in this package: the text is English only and changes between releases. Read it from the live site, ${SITE_URL}/llms.txt (section "Brand and content"), where each page is Markdown at \`${SITE_URL}/brand/<page>.md\` or \`${SITE_URL}/content/<page>.md\`.`,
    ''
  ].join('\n')
}

function patterns() {
  const abs = resolve(REPO_ROOT, 'skills/patterns.json')
  return existsSync(abs) ? JSON.parse(readFileSync(abs, 'utf-8')).patterns : []
}

export function buildLlms(catalog = loadCatalog(), { inline = false } = {}) {
  const files = {}
  const index = [header(catalog)]
  const preamble = `These pages describe \`${catalog.package}\` ${catalog.azionUiVersion}. When they disagree with what you remember from training, follow them.`
  const fullParts = [
    `${header(catalog)}\n${preamble}\n\n## How this file is cut\n\n${bullets([
      'Each component appears with the first two sentences of its purpose, its first example only, its sub-component, state and accessibility notes cut to their first sentence (a note that hands work to the app stays whole), related components as names, and without its right-to-left, internationalization and responsive notes.',
      'Each block appears with its guidelines, its first eight request phrases, its building blocks, related blocks and variants as names, its state and accessibility notes cut to their first sentence, and without its copy and API v6 notes; the block page names its files.',
      `Classes on a component tag: ${allowedClasses({})} A component marked style seam says so on its own entry.`,
      'Each component page under `llms/` also lists the names Azion UI 5 used that no longer work, under Common mistakes.',
      'Every page under `llms/` is complete: open it (the path is in the comment above each entry) for every example, part, variant and file.'
    ])}\n`
  ]
  const siteParts = [
    `${header(catalog)}\n${preamble}\n\n## How this file is cut\n\n${bullets([
      'This file holds the components of the marketing and documentation sites (surface `site` and `docs`), cut like `llms-full.txt`: two sentences of purpose, first example only, sub-component, state and accessibility notes cut to their first sentence, related components as names, no right-to-left, internationalization and responsive notes.',
      'Foundations, blocks and the product (`app`) components are in `llms-full.txt`, which also states the rule for classes on a component tag.'
    ])}\n`
  ]

  const found = foundations(catalog)
  const slugs = new Set(found.map((f) => f.slug))
  const patternPages = patterns()
  const skillOf = (skill, file = 'SKILL.md') => `../skills/${skill}/${file}`
  const merged = new Map(
    patternPages.filter((page) => slugs.has(page.slug)).map((page) => [page.slug, page])
  )
  index.push('## Foundations', '')
  for (const f of found) {
    Object.assign(files, splitFoundation(f))
    const skill = merged.get(f.slug)
    index.push(
      `- [${f.title}](foundations/${f.slug}.md): ${indexLine(f.summary)}${skill ? ` Working steps: [${skill.skill}](${skillOf(skill.skill)}).` : ''}`
    )
    fullParts.push(`<!-- foundations/${f.slug}.md -->\n\n${namesOnly(f.compact ?? f.md)}`)
  }
  index.push('')

  const ownPatterns = patternPages.filter((page) => !merged.has(page.slug))
  if (ownPatterns.length) {
    index.push('## Patterns', '')
    for (const page of ownPatterns) {
      index.push(`- [${page.title}](${skillOf(page.skill)}): ${page.summary}`)
      for (const reference of page.references ?? [])
        index.push(
          `- [${reference.title}](${skillOf(page.skill, reference.file)}): ${reference.summary}`
        )
    }
    index.push('')
  }

  const ids = Object.keys(catalog.blocks).sort()
  const blockGroups = {}
  for (const id of ids) (blockGroups[id.split('/')[0]] ||= []).push(id)
  const blockSections = []
  for (const [group, list] of Object.entries(blockGroups)) {
    const entries = []
    for (const id of list) {
      const p = catalog.block(id)
      Object.assign(files, blockPages(catalog, id, { inline }))
      entries.push(
        `- [${id}](blocks/${id}.md): ${p.stability === 'preview' ? 'Preview. ' : ''}${indexLine(p.guidelinesSummary || p.summary)}`
      )
      fullParts.push(
        `<!-- blocks/${id}.md -->\n\n${namesOnly(blockPage(catalog, id, { full: false }))}`
      )
    }
    blockSections.push({
      title: titleOf(group),
      entries,
      names: list.map((id) => id.split('/').pop())
    })
  }
  const blockIndex = groupIndex(files, {
    file: 'blocks',
    title: 'Azion UI blocks',
    lead: `Every block of \`${catalog.package}\` with what it is for, by group. A block is a reviewed screen you copy with \`npx @aziontech/ui add <id>\`; start every screen from one.`,
    groupLead: (group) =>
      `The ${group} blocks of \`${catalog.package}\`, each with what it is for. Copy one with \`npx @aziontech/ui add <id>\`.`,
    sections: blockSections
  })
  index.push(
    '## Blocks',
    '',
    '- [Every block, with what it is for](blocks.md): start every screen from a block, then fill gaps with components. A block page is `blocks/<group>/<id>.md` (`blocks/view/view-table.md`).',
    ...blockIndex.map(
      ({ title, href, names: list }) => `- [${title}](${href}): ${list.join(', ')}`
    ),
    ''
  )

  const demos = buildDemosIndex()
  index.push('## Demos', '', demosIndexLine(demos), '')

  const names = componentNames(catalog)
  const byCategory = {}
  for (const n of names) (byCategory[catalog.imports[n].category ?? 'other'] ||= []).push(n)
  const componentSections = []
  for (const cat of Object.keys(byCategory).sort()) {
    const entries = []
    for (const n of byCategory[cat]) {
      const page = componentPage(catalog, n, { inline })
      files[`components/${n}.md`] = page.md
      Object.assign(files, page.extra)
      files[`components/${n}.json`] = apiJson(componentApi(catalog, n), new Set(names))
      entries.push(
        `- [${binding(n)}](components/${n}.md): ${catalog.imports[n].stability === 'preview' ? 'Preview. ' : ''}${indexLine(catalog.imports[n].purpose)}`
      )
      const surface = catalog.imports[n].surface ?? 'app'
      ;(surface === 'app' ? fullParts : siteParts).push(
        `<!-- components/${n}.md -->\n\n${namesOnly(componentPage(catalog, n, { full: false }))}`
      )
    }
    componentSections.push({
      title: CATEGORY_TITLES[cat] ?? titleOf(cat),
      entries,
      names: byCategory[cat].map(binding)
    })
  }
  const componentIndex = groupIndex(files, {
    file: 'components',
    title: 'Azion UI components',
    lead: `Every component of \`${catalog.package}\` with what it is for, by category. Import each from its own subpath, \`@aziontech/ui/<name>\`.`,
    groupLead: (group) =>
      `The components of the ${group} category of \`${catalog.package}\`, each with what it is for. Import each from its own subpath, \`@aziontech/ui/<name>\`.`,
    sections: componentSections
  })
  index.push(
    '## Components',
    '',
    '- [Every component, with what it is for](components.md): import each from its own subpath, `@aziontech/ui/<name>`. A component page is `components/<name>.md`, the name in kebab case (`DataTable` is `components/data-table.md`).',
    ...componentIndex.map(
      ({ title, href, names: list }) => `- [${title}](${href}): ${list.join(', ')}`
    ),
    ''
  )

  const composables = composableNames(catalog)
    .map((n) => [n, composablePage(catalog, n)])
    .filter(([, page]) => page)
  if (composables.length) {
    index.push('## Composables', '')
    for (const [n, page] of composables) {
      files[`composables/${n}.md`] = withContents(page.md)
      index.push(`- [${page.fn}](composables/${n}.md): ${composableSummary(n)}`)
      fullParts.push(`<!-- composables/${n}.md -->\n\n${page.compact}`)
    }
    index.push('')
  }

  const joinParts = (parts) =>
    compactTables(parts.join('\n\n---\n\n'))
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd() + '\n'
  files['llms-full.txt'] = joinParts(fullParts)
  files['llms-full-site.txt'] = joinParts(siteParts)
  for (const [file, text] of Object.entries(files))
    if (/\.(?:md|txt)$/.test(file)) files[file] = compactTables(stripInternal(text))
  for (const [file, page] of Object.entries(demoPages(demos, catalog.blocks))) {
    files[file] = page
    if (file.startsWith('product-ui/demos/'))
      files['llms-full.txt'] += `\n---\n\n<!-- ${file} -->\n\n${page.replaceAll('](../../', '](')}`
  }
  Object.assign(files, whatsNewPages())
  Object.assign(files, resolveAnchors(files))
  const size = (file) => `${Math.round(Buffer.byteLength(files[file]) / 1024)} KB`
  index.push(
    '## Optional',
    '',
    WHATS_NEW_LINE,
    `- [llms-full.txt](llms-full.txt): ${size('llms-full.txt')}. Every foundation, block, product (\`app\`) component and demo flow page in one file, cut short: block guidelines without their code, one example per component.`,
    `- [llms-full-site.txt](llms-full-site.txt): ${size('llms-full-site.txt')}. The same cut for the site and docs components (surface \`site\` and \`docs\`).`,
    '- [catalog.json](../catalog.json): the machine catalog the pages are generated from (exports, props, tokens, blocks).',
    ''
  )
  files['llms.txt'] =
    index
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd() + '\n'
  files['llms.txt'] = stripInternal(files['llms.txt'])
  if (inline) files['llms.txt'] = siteLlmsTxt(files['llms.txt'])
  return files
}

function listFiles(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) listFiles(p, out)
    else out.push(relative(OUT_DIR, p).split('\\').join('/'))
  }
  return out
}

export function checkLlms(files = buildLlms()) {
  const drift = []
  for (const [file, text] of Object.entries(files)) {
    const abs = resolve(OUT_DIR, file)
    if (!existsSync(abs)) drift.push(`missing llms/${file}`)
    else if (readFileSync(abs, 'utf-8') !== text) drift.push(`stale llms/${file}`)
  }
  for (const file of listFiles(OUT_DIR)) if (!(file in files)) drift.push(`extra llms/${file}`)
  for (const [file, budget] of Object.entries(FULL_BUDGETS)) {
    const bytes = Buffer.byteLength(files[file] ?? '')
    if (bytes > budget) drift.push(`${file} is ${bytes} bytes, over the ${budget} budget`)
  }
  return drift
}

export function writeLlms(files = buildLlms()) {
  rmSync(OUT_DIR, { recursive: true, force: true })
  for (const [file, text] of Object.entries(files)) {
    const abs = resolve(OUT_DIR, file)
    mkdirSync(dirname(abs), { recursive: true })
    writeFileSync(abs, text, 'utf-8')
  }
  return files
}

export function summary(files) {
  const count = (re) => Object.keys(files).filter((f) => re.test(f)).length
  const kb = (f) => Math.round(Buffer.byteLength(files[f]) / 1024)
  return `llms/ written: llms.txt (${kb('llms.txt')} KB), llms-full.txt (${kb('llms-full.txt')} KB), llms-full-site.txt (${kb('llms-full-site.txt')} KB), ${count(/^components\/.*\.md$/)} component pages + ${count(/\.json$/)} JSON, ${count(/^blocks\//)} block pages, ${count(/^foundations\//)} foundation pages, ${count(/^composables\//)} composable pages, ${count(/^product-ui\//)} demo pages`
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const files = buildLlms()
  if (process.argv.includes('--check')) {
    const drift = checkLlms(files)
    if (drift.length) {
      process.stderr.write(
        `✖ llms/ out of sync (${drift.length}):\n  ${drift.slice(0, 20).join('\n  ')}\nRun: node scripts/build-llms.mjs (or build:catalog)\n`
      )
      process.exit(1)
    }
    process.stdout.write(`✓ llms/ in sync (${Object.keys(files).length} files)\n`)
    process.exit(0)
  }
  writeLlms(files)
  process.stdout.write(`${summary(files)}\n`)
}
