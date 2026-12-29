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

export function whatsNewPage(root = ROOT) {
  const versions = releaseHistory(root).map(
    ({ version, date, body }) =>
      `## ${version === 'next' ? 'Next version' : version}\n\n${date ? `Released on ${date}.` : 'Not released yet.'}\n\n${body}`
  )
  return `${[
    '# What is new in each version',
    '> What changed in each version of Azion UI, its theme, icons and MCP server, and in the brand pages and templates, newest first: who it affects and what to do.',
    ...(versions.length ? versions : ['No version has notes yet.'])
  ].join('\n\n')}\n`
}
