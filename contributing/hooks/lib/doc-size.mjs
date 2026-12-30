import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const AGENT_LIMIT = 24000
export const DOCUMENT_LIMIT = 40000
export const DESCRIPTION_LIMIT = 1024

export const REGISTERS = {
  'ROADMAP.md': 'the plan, one row per item: an agent searches for the item it works on',
  'contributing/docs/DECISIONS.md':
    'the decision register, one row per owner decision: rows are added and found by their code',
  'packages/ui/docs/reviews/size-budgets-v6.md':
    'the budget record, one line per raised entry: lines are added and found by the entry name',
  'packages/ui/MIGRATION_V6.md':
    'the 6.0 migration, one entry per removed or renamed name: found by the old name',
  'packages/ui/docs/migration-v6-maps.md':
    'the old to new name maps of 6.0, one row per name: found by the old name',
  'CHANGELOG.md': 'one entry per release, written by release-please',
  'packages/icons/CHANGELOG.md': 'one entry per release, written by release-please',
  'packages/theme/CHANGELOG.md': 'one entry per release, written by release-please',
  'packages/ui/CHANGELOG.md': 'one entry per release, written by release-please'
}

export const GENERATED = {
  'packages/ui/llms/': 'check:llms-size',
  'packages/icons/docs/ICONS.md': 'check:manifest'
}

const HOMES =
  /^(?:[^/]+\.md$|\.github\/|apps\/|assets\/|contributing\/|lint-canaries\/|packages\/|release-notes\/)/

export const KINDS = [
  { id: 'register', limit: null, test: (file) => Object.hasOwn(REGISTERS, file) },
  {
    id: 'generated',
    limit: null,
    test: (file) =>
      Object.keys(GENERATED).some((path) =>
        path.endsWith('/') ? file.startsWith(path) : file === path
      )
  },
  {
    id: 'agent instructions',
    limit: AGENT_LIMIT,
    test: (file) => /(?:^|\/)(?:AGENTS|CLAUDE)\.md$/.test(file)
  },
  {
    id: 'skill',
    limit: AGENT_LIMIT,
    described: true,
    test: (file) => /^(?:contributing\/)?skills\/[^/]+\/SKILL\.md$/.test(file)
  },
  {
    id: 'skill reference',
    limit: AGENT_LIMIT,
    test: (file) => /^(?:contributing\/)?skills\//.test(file)
  },
  { id: 'rule', limit: AGENT_LIMIT, test: (file) => /^(?:contributing\/)?rules\//.test(file) },
  {
    id: 'agent brief',
    limit: AGENT_LIMIT,
    described: true,
    test: (file) => /^(?:contributing\/)?agents\//.test(file)
  },
  {
    id: 'command',
    limit: AGENT_LIMIT,
    described: true,
    test: (file) => file.startsWith('contributing/commands/')
  },
  { id: 'spec', limit: DOCUMENT_LIMIT, test: (file) => file.startsWith('.specs/') },
  {
    id: 'block guidelines',
    limit: DOCUMENT_LIMIT,
    test: (file) => /^packages\/ui\/blocks\/.+\/guidelines\.md$/.test(file)
  },
  { id: 'document', limit: DOCUMENT_LIMIT, test: (file) => HOMES.test(file) }
]

export const kindOf = (file) => KINDS.find((kind) => kind.test(file)) ?? null

export function descriptionOf(text) {
  const front = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? ''
  const lines = front.split('\n')
  const at = lines.findIndex((line) => line.startsWith('description:'))
  if (at === -1) return ''
  const rest = lines.slice(at + 1)
  const end = rest.findIndex((line) => /^\S/.test(line))
  return [
    lines[at].slice('description:'.length).replace(/^\s*[>|][+-]?\s*$/, ''),
    ...(end === -1 ? rest : rest.slice(0, end))
  ]
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' ')
}

const count = (n) => n.toLocaleString('en-US')

export function sizeFindings(file, text) {
  if (!/\.mdx?$/.test(file)) return []
  const kind = kindOf(file)
  if (!kind)
    return [
      {
        id: 'doc-kind',
        file,
        message:
          'no kind in the size table covers this folder: add the folder to a kind in contributing/hooks/lib/doc-size.mjs, so the document has a limit.'
      }
    ]
  const findings = []
  if (kind.limit !== null && text.length > kind.limit)
    findings.push({
      id: 'doc-size',
      file,
      message: `${count(text.length)} characters, over the limit of ${count(kind.limit)} (${kind.id}). Move one task or topic to its own file and link it with when to open it.`
    })
  const description = kind.described ? descriptionOf(text).length : 0
  if (description > DESCRIPTION_LIMIT)
    findings.push({
      id: 'description-size',
      file,
      message: `the description has ${count(description)} characters, over the ${count(DESCRIPTION_LIMIT)} every conversation carries.`
    })
  return findings
}

export function repoDocs(root) {
  const listed = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '*.md', '*.mdx'],
    { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
  )
  return [...new Set(listed.split('\0'))].filter((file) => {
    if (!file) return false
    const stat = lstatSync(join(root, file), { throwIfNoEntry: false })
    return stat?.isFile() ?? false
  })
}

export function checkDocs(root, files = repoDocs(root)) {
  return files.flatMap((file) => sizeFindings(file, readFileSync(join(root, file), 'utf8')))
}
