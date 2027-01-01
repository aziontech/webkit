import { fileURLToPath } from 'node:url'

import { pageItems, releaseHistory } from '../../../../scripts/lib/release-note-files.mjs'

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url))

export const WHATS_NEW_FILE = 'catalog/whats-new.json'
export const WHATS_NEW_PAGE = 'releases.md'
export const WHATS_NEW_LINE = `- [What is new in each version](${WHATS_NEW_PAGE}): what changed, who it affects and what to do. Read it before and after you update the package; MCP: \`list_releases\`.`

export function buildWhatsNew(root = ROOT) {
  return {
    page: 'https://design.azion.run/releases',
    releases: releaseHistory(root).map(({ version, date, body }) => ({
      version,
      date,
      items: pageItems(body)
    }))
  }
}

const PAGE_TARGET = 20_000
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export function whatsNewPages(root = ROOT, target = PAGE_TARGET) {
  const whole = whatsNewPage(root)
  if (whole.length <= target) return { [WHATS_NEW_PAGE]: whole }
  const pages = {}
  const index = releaseHistory(root).map(({ version, date, body }) => {
    const name = version === 'next' ? 'Next version' : version
    const when = date ? `Released on ${date}.` : 'Not released yet.'
    const [lead, ...kinds] = body.split(/^(?=### )/m).map((text) => text.trim())
    const links = kinds.map((text) => {
      const [heading, ...rest] = text.split('\n')
      const kind = heading.slice(4).trim()
      const path = `releases/${version}-${slug(kind)}.md`
      const notes = rest.join('\n').trim()
      pages[path] = `# ${name}: ${kind}\n\n> Part of [what is new in each version](../${WHATS_NEW_PAGE}). ${when}\n\n${notes}\n`
      return `- [${kind}](${path}): ${notes.match(/^- /gm)?.length ?? 0} notes`
    })
    return [`## ${name}`, when, lead, links.join('\n')].filter(Boolean).join('\n\n')
  })
  return { [WHATS_NEW_PAGE]: `${[...PAGE_HEAD, ...index].join('\n\n')}\n`, ...pages }
}

const PAGE_HEAD = [
  '# What is new in each version',
  '> What changed in each version of Azion UI, its theme, icons and MCP server, and in the brand pages and templates, newest first: who it affects and what to do.'
]

export function whatsNewPage(root = ROOT) {
  const versions = releaseHistory(root).map(
    ({ version, date, body }) =>
      `## ${version === 'next' ? 'Next version' : version}\n\n${date ? `Released on ${date}.` : 'Not released yet.'}\n\n${body}`
  )
  return `${[
    ...PAGE_HEAD,
    ...(versions.length ? versions : ['No version has notes yet.'])
  ].join('\n\n')}\n`
}
