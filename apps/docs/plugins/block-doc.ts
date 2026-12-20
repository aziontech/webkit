import { existsSync, readFileSync } from 'node:fs'
import { basename, join, relative } from 'node:path'

import { blockStatePicture } from '../src/lib/block-thumbnails.ts'
import type { BlockDoc, Row } from '../src/lib/types.ts'
import { sentenceTitle, spacedTitle } from '../src/lib/words.ts'
import { type ApiRow, type BlockApi, guidelineApi, readBlockApi } from './block-api.ts'
import { oncePerBuild } from './build-cache.ts'
import { markdown, plainInline, sectionOf, splitLead, stripReviewerNotes } from './content.ts'
import { APP, AZION_UI, packageContent, readBlocks, walk } from './paths.ts'

const SUMMARY_MAX = 300
const SOURCE = /\.(vue|ts)$/
const REFERENCE = /<a href="(\/(?:blocks|components)\/[^"#]+)">/g

const blocks = oncePerBuild(readBlocks)

const blockDir = (dir: string) => join(packageContent(AZION_UI, 'blocks'), dir)

const blockTitles = oncePerBuild(
  () => new Map(blocks().map((block): [string, string] => [block.id, spacedTitle(block.name)]))
)

const nameBlocks = (text: string) =>
  text.replace(/`([a-z-]+\/[a-z0-9-]+)`/g, (code, id: string) => blockTitles().get(id) ?? code)

export function blockLead(summary: string): string {
  const source = nameBlocks(stripReviewerNotes(summary))
  const text = plainInline(source)
  return text.length <= SUMMARY_MAX ? text : splitLead(source).lead
}

const titleStates = (text: string, names: string[]) =>
  text.replace(/^(- \**)([A-Za-z0-9]+)(?=\**:)/gm, (line, mark: string, name: string) =>
    names.includes(name) ? `${mark}${sentenceTitle(name)}` : line
  )

export function blockSourceFiles(dir: string): string[] {
  const block = blocks().find((item) => item.dir === dir)
  const states = new Set(block?.states.map((state) => state.file))
  const root = blockDir(dir)
  const own = walk(root, (name) => SOURCE.test(name))
    .map((file) => relative(root, file).split('\\').join('/'))
    .filter((file) => !states.has(file) && !file.startsWith('variants/'))
  const rank = (file: string) => (file.endsWith('.vue') ? 0 : 1)
  return [
    ...(block ? [block.primary.file] : []),
    ...own.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
  ]
}

function describe(rows: ApiRow[], written: Map<string, string>, inline: (text: string) => string) {
  return rows.map((row): Row => {
    const name = row.name.replace(/^v-model:/, '')
    const note = row.doc || written.get(name) || written.get(`v-model:${name}`)
    return {
      name: row.name,
      type: row.type,
      default: row.default,
      doc: inline(note || written.get(`update:${name}`) || '')
    }
  })
}

function apiRows(
  api: BlockApi,
  written: Map<string, string>,
  inline: (text: string) => string
): BlockDoc['api'] {
  return {
    props: describe(api.props, written, inline),
    models: describe(api.models, written, inline),
    events: describe(api.events, written, inline),
    slots: describe(api.slots, written, inline)
  }
}

const hasPicture = (id: string, slug: string) =>
  (['light', 'dark'] as const).every((theme) =>
    existsSync(join(APP, 'public', blockStatePicture(id, slug, theme)))
  )

export async function buildBlock(dir: string): Promise<BlockDoc> {
  const block = blocks().find((item) => item.dir === dir)
  if (!block) throw new Error(`no block in ${dir}`)
  const file = join(blockDir(dir), 'guidelines.md')
  const md = await markdown(file, { linkNames: true })
  const source = existsSync(file) ? readFileSync(file, 'utf8') : ''
  const states = titleStates(
    sectionOf(source, 'States'),
    block.states.map((state) => state.name)
  )
  const related = [...md.render(sectionOf(source, 'Related')).matchAll(REFERENCE)].map(
    ([, href]) => href as string
  )
  return {
    lead: blockLead(block.summary ?? ''),
    page: basename(block.primary.file),
    states: block.states.map((state) => {
      const summary = stripReviewerNotes(state.summary ?? '')
      return {
        name: state.name,
        slug: state.slug,
        file: state.file,
        lead: summary ? splitLead(summary, (text) => md.renderInline(text)).lead : '',
        summary: summary ? md.renderInline(summary) : '',
        picture: hasPicture(block.id, state.slug)
      }
    }),
    files: blockSourceFiles(dir),
    api: apiRows(
      readBlockApi(join(blockDir(dir), block.primary.file)),
      guidelineApi(source),
      (text) => md.renderInline(text)
    ),
    notes: states ? md.render(states) : '',
    related: [...new Set(related)].filter((href) => href !== `/blocks/${block.id}`)
  }
}
