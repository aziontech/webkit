#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import {
  changelogWithNotes,
  isNoteFile,
  mergeNotes,
  noteProblems,
  NOTES_DIR,
  pageBody,
  pageDate,
  parseNote,
  RELEASES_DIR
} from './lib/release-note-files.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export const MODEL = 'claude-opus-5-5'
export const REPOSITORY = 'aziontech/webkit'
export const NOTHING_CHANGED = 'Nothing that people use changed in this version.'

const COMPONENTS = 'packages/ui/src/components/'
const BLOCKS = 'packages/ui/blocks/'
const DEMOS = 'apps/demos/'
const PATTERNS_INDEX = 'skills/patterns.json'
const SHARED_BEHAVIOUR = ['packages/ui/src/composables/', 'packages/ui/src/utils/']
const LOCALES = 'packages/ui/src/locales/'
export const SHARED_BEHAVIOUR_AREA = 'Shared component behaviour'
export const DEFAULT_TEXT_AREA = 'Component default text'
const OTHER_AREAS = [
  [/^packages\/theme\/(?:src|fonts)\//, { kind: 'theme', name: 'Theme' }],
  [/^packages\/icons\/src\//, { kind: 'icons', name: 'Icons' }],
  [/^packages\/ui-mcp\/(?:src|app)\//, { kind: 'mcp', name: 'MCP server' }],
  [
    /^apps\/docs\/content\/(?:brand|content(?!\/messages))\/[^/]+\.md$/,
    { kind: 'brand', name: 'Brand pages' }
  ],
  [/^apps\/docs\/content\/templates\/[^/]+\.md$/, { kind: 'templates', name: 'Templates' }]
]
const TEST_FILE = /(\.test\.|\.spec\.|\/test\/|\/__tests__\/|\.figma\.ts$)/

export function readSources(root = ROOT) {
  const catalog = JSON.parse(readFileSync(join(root, 'packages/ui/catalog.json'), 'utf8'))
  const patterns = JSON.parse(readFileSync(join(root, PATTERNS_INDEX), 'utf8'))
  const flows = existsSync(join(root, 'apps/demos/flows.json'))
    ? JSON.parse(readFileSync(join(root, 'apps/demos/flows.json'), 'utf8'))
    : { flows: [] }
  return { catalog, patterns, flows }
}

const pascal = (kebab) =>
  kebab
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('')

const humanize = (kebab) => {
  const text = kebab.replaceAll('-', ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function componentName(file, catalog) {
  const [category, folder] = file.slice(COMPONENTS.length).split('/')
  if (!category || !folder) return null
  const prefix = `./src/components/${category}/${folder}/`
  const entry = Object.entries(catalog.imports ?? {}).find(
    ([, item]) =>
      (item.kind === 'component' || item.kind === 'root') &&
      typeof item.target === 'string' &&
      item.target.startsWith(prefix) &&
      !item.target.slice(prefix.length).includes('/')
  )
  return pascal(entry ? entry[0] : folder)
}

export function blockName(file, catalog) {
  const [group, folder] = file.slice(BLOCKS.length).split('/')
  if (!group || !folder) return null
  const id = `${group}/${folder}`
  const block = catalog.blocks?.[id]
  return `${block?.name ?? pascal(folder)} block (${id})`
}

export function demoName(file, flows) {
  const rest = file.slice(DEMOS.length)
  if (rest === 'flows.json') return 'Demo flows'
  const page = /^src\/pages\/(?:.+\/)?([a-z0-9-]+?)(?:-page)?\.vue$/.exec(rest)
  if (page) {
    const stem = page[1]
    const flow = (flows.flows ?? []).find((item) => item.name === stem)
    return `${flow ? flow.title : humanize(stem)} demo`
  }
  if (!/^src\/.+\.(vue|ts)$/.test(rest) || rest.endsWith('.d.ts')) return null
  return 'Demos app'
}

export function patternName(file, patterns) {
  if (file === PATTERNS_INDEX) return 'Patterns index'
  const skill = /^skills\/([^/]+)\//.exec(file)?.[1]
  if (!skill) return null
  const pattern = (patterns.patterns ?? []).find((item) => item.skill === skill)
  return pattern ? `${pattern.title} pattern` : null
}

export function userFacingArea(path, sources) {
  const file = path.replace(/^packages\/webkit\//, 'packages/ui/')
  if (TEST_FILE.test(file)) return null
  if (file.startsWith(COMPONENTS)) {
    const name = componentName(file, sources.catalog)
    return name ? { kind: 'component', name } : null
  }
  if (SHARED_BEHAVIOUR.some((prefix) => file.startsWith(prefix)))
    return { kind: 'component', name: SHARED_BEHAVIOUR_AREA }
  if (file.startsWith(LOCALES)) return { kind: 'component', name: DEFAULT_TEXT_AREA }
  if (file.startsWith(BLOCKS)) {
    const name = blockName(file, sources.catalog)
    return name ? { kind: 'block', name } : null
  }
  if (file.startsWith(DEMOS)) {
    const name = demoName(file, sources.flows)
    return name ? { kind: 'demo', name } : null
  }
  if (file === PATTERNS_INDEX || file.startsWith('skills/')) {
    const name = patternName(file, sources.patterns)
    return name ? { kind: 'pattern', name } : null
  }
  return OTHER_AREAS.find(([pattern]) => pattern.test(file))?.[1] ?? null
}

export function userFacingAreas(files, sources) {
  const seen = new Map()
  for (const file of files) {
    const area = userFacingArea(file, sources)
    if (area) seen.set(`${area.kind}:${area.name}`, area)
  }
  return [...seen.values()].sort(
    (a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name)
  )
}

const CONVENTIONAL = /^(\w+)(?:\(([^)]*)\))?(!)?:\s*(.+)$/

export function parseSubject(subject) {
  const match = CONVENTIONAL.exec(subject.trim())
  const pr = /\s*\(#(\d+)\)\s*$/.exec(subject)
  const title = (match ? match[4] : subject).replace(/\s*\(#\d+\)\s*$/, '').trim()
  return {
    type: match ? match[1] : 'other',
    breaking: Boolean(match?.[3]),
    pr: pr ? Number(pr[1]) : null,
    title
  }
}

export function parseVersion(tag) {
  const match = /(\d+)\.(\d+)\.(\d+)$/.exec(tag)
  return match ? match.slice(1, 4).map(Number) : null
}

export function compareVersions(a, b) {
  const left = parseVersion(a) ?? [0, 0, 0]
  const right = parseVersion(b) ?? [0, 0, 0]
  for (let index = 0; index < 3; index += 1)
    if (left[index] !== right[index]) return left[index] - right[index]
  return 0
}

export const isReleaseTag = (tag) =>
  /^v\d+\.\d+\.\d+$/.test(tag) || /^@aziontech\/(ui|webkit)@\d+\.\d+\.\d+$/.test(tag)

export function pickRange(tags, version, previous) {
  const releases = tags.filter(isReleaseTag).sort((a, b) => compareVersions(b, a))
  const named = (wanted) =>
    isReleaseTag(wanted)
      ? wanted
      : (releases.find((tag) => parseVersion(tag)?.join('.') === wanted.replace(/^v/, '')) ??
        `v${wanted.replace(/^v/, '')}`)
  const current = version ? named(version) : releases[0]
  if (!current) throw new Error('release-notes: no release tag found (vX.Y.Z).')
  const older = previous ?? releases.find((tag) => compareVersions(tag, current) < 0)
  if (!older) throw new Error(`release-notes: no release before ${current} to compare with.`)
  return { current, previous: older }
}

const RECORD = '\x1e'
const FIELD = '\x1f'

export function parseLog(output) {
  return output
    .split(RECORD)
    .map((record) => record.replace(/^\n+/, ''))
    .filter(Boolean)
    .map((record) => {
      const [hash = '', subject = '', body = '', files = ''] = record.split(FIELD)
      return {
        hash: hash.trim(),
        subject: subject.trim(),
        body: body.trim(),
        files: files
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
      }
    })
}

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
}

export function readCommits(previous, current, run = git) {
  const log = run([
    'log',
    '--no-merges',
    `--format=${RECORD}%H${FIELD}%s${FIELD}%b${FIELD}`,
    '--name-only',
    `${previous}..${current}`
  ])
  return parseLog(log)
}

const NO_NOTE = /^[\s*-]*Release-note:[ \t]*none\b/im

async function fetchPullRequest(number, token, repository) {
  const response = await fetch(`https://api.github.com/repos/${repository}/pulls/${number}`, {
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${token}`,
      'x-github-api-version': '2022-11-28'
    }
  })
  if (!response.ok) return null
  const data = await response.json()
  return { title: String(data.title ?? ''), body: String(data.body ?? '') }
}

export async function collectChanges(commits, sources, options = {}) {
  const { token, repository = REPOSITORY, pullRequest = fetchPullRequest } = options
  const changes = []
  for (const commit of commits) {
    const areas = userFacingAreas(commit.files, sources)
    if (areas.length === 0) continue
    const parsed = parseSubject(commit.subject)
    let title = parsed.title
    let body = commit.body
    if (parsed.pr && token) {
      const pr = await pullRequest(parsed.pr, token, repository)
      if (pr) {
        title = parseSubject(pr.title).title || title
        body = pr.body || body
      }
    }
    if (NO_NOTE.test(commit.body) || NO_NOTE.test(body)) continue
    changes.push({
      type: parsed.type,
      breaking: parsed.breaking || /^BREAKING[ -]CHANGE:/m.test(body),
      title,
      body,
      areas
    })
  }
  return changes
}

export const SYSTEM_PROMPT = `You write the release notes of Azion UI, a Vue design system, and of what ships with it, for the people who build apps, sites, slides and documents with it.

Write only about components, blocks, demos and patterns, theme tokens and fonts, icons, the MCP server, brand pages and templates. Leave out anything about tooling, CI, tests, how the docs site is built or dependencies unless it changes what a user of one of those sees or can do.

Format, in Markdown:
- Use these level-3 headings, in this order, and only the ones that have items: "### Breaking", "### New", "### Improved", "### Fixed". "### Breaking" appears only when the version is a major or a change is marked breaking.
- Under each heading, a bulleted list. Each item starts with the name of the component, block, demo, pattern, token, icon, tool, brand page or template in bold, then says in plain words what a user can now do or what changed for them. For a breaking item, say what to change in an app.
- Merge items that describe the same change. Drop changes with nothing a user would notice.
- "Shared component behaviour" and "Component default text" are code that many components share. Name the components the description says a user sees the change in; when it names none, start the item with the area name.

Style:
- Short, plain sentences. Sentence case. No em dashes. No exclamation marks.
- No commit hashes, pull request numbers, issue keys (such as ENG-123), branch names, file paths or internal jargon (lanes, gates, baselines, ratchets, audits).
- Use the official Azion product names as written in the input.
- Do not invent anything that the input does not say.

Answer with the Markdown only: no title, no introduction and no closing line.`

export function buildPrompt({ version, previous, major, changes }) {
  const lines = [
    `Version: ${version}`,
    `Previous version: ${previous}`,
    `Major version: ${major ? 'yes' : 'no'}`,
    '',
    'Changes merged in this version, each with what it touched:',
    ''
  ]
  changes.forEach((change, index) => {
    lines.push(`## Change ${index + 1}`)
    lines.push(`Type: ${change.type}${change.breaking ? ' (breaking)' : ''}`)
    lines.push(`Title: ${change.title}`)
    lines.push(`Touches: ${change.areas.map((area) => `${area.name} (${area.kind})`).join(', ')}`)
    if (change.body) lines.push('Description:', change.body)
    lines.push('')
  })
  return lines.join('\n').trimEnd()
}

export function releaseFile({ version, date, notes }) {
  return `---\nversion: ${version}\ndate: ${date}\n---\n\n${notes.trim()}\n`
}

const alreadyWritten = (version) =>
  `release-notes: ${RELEASES_DIR}/${version}.md already exists. Edit it, or run again with --force to replace it.`

export const releasePath = (version, root = ROOT) => join(root, RELEASES_DIR, `${version}.md`)

export function writeRelease({ version, date, notes }, root = ROOT, { force = false } = {}) {
  const file = releasePath(version, root)
  if (existsSync(file) && !force && pageDate(readFileSync(file, 'utf8')))
    throw new Error(alreadyWritten(version))
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, releaseFile({ version, date, notes }))
  return file
}

async function loadAnthropic(root = ROOT) {
  const tools = createRequire(join(root, '.github/tools/release-notes/package.json'))
  let specifier = '@anthropic-ai/sdk'
  try {
    specifier = pathToFileURL(tools.resolve('@anthropic-ai/sdk')).href
  } catch {
    specifier = '@anthropic-ai/sdk'
  }
  const module = await import(specifier)
  return module.default
}

export async function askClaude({ system, prompt }, client) {
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium' },
    system,
    messages: [{ role: 'user', content: prompt }]
  })
  if (response.stop_reason === 'refusal')
    throw new Error(
      `release-notes: Claude declined to write the notes (${response.stop_details?.category ?? 'no category'}).`
    )
  if (response.stop_reason === 'max_tokens')
    throw new Error('release-notes: the notes hit the token limit before they were finished.')
  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim()
  if (!text) throw new Error('release-notes: Claude returned no text.')
  return text
}

export function claudeCodeArgs(system) {
  return [
    '-p',
    '--model',
    MODEL,
    '--effort',
    'medium',
    '--system-prompt',
    system,
    '--tools',
    '',
    '--strict-mcp-config',
    '--no-session-persistence',
    '--output-format',
    'text'
  ]
}

export function askClaudeCode({ system, prompt }, run = execFileSync) {
  const env = { ...process.env }
  delete env.CLAUDECODE
  const text = String(
    run('claude', claudeCodeArgs(system), {
      input: prompt,
      cwd: tmpdir(),
      env,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024
    })
  ).trim()
  if (!text) throw new Error('release-notes: Claude Code returned no text.')
  return text
}

export async function generateNotes({ version, previous, changes }, write) {
  if (changes.length === 0) return NOTHING_CHANGED
  const [major] = parseVersion(version) ?? [0]
  const [previousMajor] = parseVersion(previous) ?? [0]
  const prompt = buildPrompt({ version, previous, major: major > previousMajor, changes })
  return write({ system: SYSTEM_PROMPT, prompt })
}

export function readNotesAt(tag, run = git) {
  return run(['ls-tree', '-r', '--name-only', tag, '--', `${NOTES_DIR}/`])
    .split('\n')
    .filter(isNoteFile)
    .map((file) => parseNote(run(['show', `${tag}:${file}`]), file))
}

function draftAt(tag, version, run = git) {
  const path = `${RELEASES_DIR}/${version}.md`
  return run(['ls-tree', '--name-only', tag, '--', path]).trim()
    ? run(['show', `${tag}:${path}`])
    : ''
}

export function releaseFromNotes({ version, date, notes, tagged = '' }, root = ROOT) {
  const problems = notes.flatMap(noteProblems)
  if (problems.length) throw new Error(`release-notes: ${problems.join('\n')}`)
  const page = releasePath(version, root)
  const current = existsSync(page) ? readFileSync(page, 'utf8') : ''
  const draft = [current, tagged].find((source) => source && !pageDate(source))
  const ahead = draft ? pageBody(draft) : ''
  if (!notes.length && !ahead) return null
  const body = mergeNotes(ahead, notes)
  writeRelease({ version, date, notes: body }, root, { force: true })
  const written = [`${RELEASES_DIR}/${version}.md`]
  const changelog = join(root, 'CHANGELOG.md')
  if (existsSync(changelog)) {
    const before = readFileSync(changelog, 'utf8')
    const after = changelogWithNotes(before, version, body)
    if (after !== before) {
      writeFileSync(changelog, after)
      written.push('CHANGELOG.md')
    }
  }
  for (const note of notes) rmSync(join(root, note.file), { force: true })
  return { written, removed: notes.map((note) => note.file) }
}

export function parseArgs(argv) {
  const removed = argv.find((arg) => arg.startsWith('--removed='))?.slice('--removed='.length)
  const positional = argv.filter((arg) => !arg.startsWith('--'))
  return {
    version: positional[0],
    previous: positional[1],
    force: argv.includes('--force'),
    claudeCode: argv.includes('--claude-code'),
    ...(removed ? { removed } : {})
  }
}

const NO_KEY =
  'release-notes: this release has no release-notes/ file, and ANTHROPIC_API_KEY is not set. Claude writes the notes from the pull requests then; set the key (a repository secret in CI), or run with --claude-code on a machine signed in to Claude Code.'

export async function writer(args, env) {
  if (args.claudeCode) return (request) => askClaudeCode(request)
  if (!env.ANTHROPIC_API_KEY)
    return () => {
      throw new Error(NO_KEY)
    }
  const Anthropic = await loadAnthropic()
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY })
  return (request) => askClaude(request, client)
}

export async function main(argv = process.argv.slice(2), env = process.env) {
  const args = parseArgs(argv)
  const tags = git(['tag', '--list']).split('\n').filter(Boolean)
  const { current, previous } = pickRange(tags, args.version, args.previous)
  const version = current.replace(/^v/, '').replace(/^@aziontech\/(ui|webkit)@/, '')
  const page = releasePath(version)
  if (existsSync(page) && pageDate(readFileSync(page, 'utf8')) && !args.force)
    throw new Error(alreadyWritten(version))
  const date = git(['log', '-1', '--format=%cs', current]).trim()
  const collected = releaseFromNotes({
    version,
    date,
    notes: readNotesAt(current),
    tagged: draftAt(current, version)
  })
  if (collected) {
    if (args.removed) writeFileSync(args.removed, collected.removed.map((f) => `${f}\n`).join(''))
    console.log(
      `release-notes: ${version}, wrote ${collected.written.join(' and ')} from ${collected.removed.length} note(s)`
    )
    return
  }
  const commits = readCommits(previous, current)
  const changes = await collectChanges(commits, readSources(), {
    token: env.GITHUB_TOKEN,
    repository: env.GITHUB_REPOSITORY || REPOSITORY
  })
  const write = await writer(args, env)
  const notes = await generateNotes({ version, previous, changes }, write)
  const file = writeRelease({ version, date, notes }, ROOT, { force: args.force })
  console.log(
    `release-notes: ${version} (since ${previous}), ${changes.length} user-facing changes, wrote ${file.slice(ROOT.length + 1)}`
  )
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
