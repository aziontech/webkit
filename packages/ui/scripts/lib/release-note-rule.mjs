import { isNoteFile } from '../../../../scripts/lib/release-note-files.mjs'
import { classifyPaths } from './derived-paths.mjs'

const RELEASE_PAGE = /^apps\/docs\/content\/releases\/\d+\.\d+\.\d+\.md$/
const PUBLISHED = /^(?:packages\/(?:ui|theme|icons|ui-mcp)|skills|rules|agents|fragments)\//
const NOT_SHIPPED = [
  /\.(?:test|spec)\.[jt]s$/,
  /\.figma\.ts$/,
  /^packages\/[^/]+\/(?:test|scripts|docs\/reviews)\//,
  /^packages\/ui\/src\/test\//,
  /^packages\/[^/]+\/(?:package\.json|README\.md|CHANGELOG\.md|MIGRATION_V\d+\.md|[^/]*config\.[jt]s|tsconfig[^/]*|perf-budgets\.json|type-coverage\.json)$/
]

const HEADER = /^(\w+)(?:\([^)]*\))?(!)?:/

export function releaseKind(title, messages = []) {
  const subjects = title ? [title] : messages.map((message) => message.split('\n')[0])
  const parsed = subjects.map((subject) => HEADER.exec(subject.trim())).filter(Boolean)
  const breaking =
    parsed.some((match) => match[2]) ||
    messages.some((message) => /^BREAKING[ -]CHANGE:/m.test(message))
  if (breaking) return 'breaking'
  return ['feat', 'fix'].find((type) => parsed.some((match) => match[1] === type)) ?? null
}

export const shippedPaths = (paths) =>
  classifyPaths(paths).source.filter(
    (path) => PUBLISHED.test(path) && !NOT_SHIPPED.some((pattern) => pattern.test(path))
  )

export function noNoteReason(texts) {
  for (const text of texts) {
    const line = String(text ?? '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .match(/^[\s*-]*Release-note:[ \t]*none[ \t]*[,:(-]?[ \t]*(\S.*)$/im)
    if (line) return line[1].replace(/\)$/, '').trim()
  }
  return null
}

export function releaseNoteProblem({ title, messages, body, paths, written, isDraftPage }) {
  const kind = releaseKind(title, messages)
  if (!kind) return null
  const shipped = shippedPaths(paths)
  if (!shipped.length) return null
  if (written.some((path) => isNoteFile(path) || (RELEASE_PAGE.test(path) && isDraftPage(path))))
    return null
  const reason = noNoteReason([body, ...messages])
  if (reason && kind !== 'breaking') return null
  const what = kind === 'breaking' ? 'a breaking change' : `a ${kind}`
  return [
    `This is ${what} of a published package and carries no release note (${shipped.length} shipped file(s), such as ${shipped[0]}).`,
    'Add release-notes/<short-name>.md: who it affects and what to do. The format is in release-notes/README.md.',
    kind === 'breaking'
      ? 'A breaking change always needs its note.'
      : 'When nobody who uses the package would notice, write in a commit message or in the pull request body: Release-note: none, <reason>'
  ].join('\n')
}
