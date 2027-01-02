import { NOT_AVAILABLE } from '../lib/results.js'

const NO_NOTES = {
  ok: false,
  available: false,
  reason:
    'This Azion UI version ships no release notes (catalog/whats-new.json). Read MIGRATION_V6.md in the @aziontech/ui package.'
}

const VERSION = /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?/

const partsOf = (version) =>
  VERSION.exec(version)
    ?.slice(1)
    .map((part) => Number(part ?? 0))

function isNewer(version, since) {
  if (version === 'next') return true
  const parts = partsOf(version)
  const at = parts.findIndex((part, index) => part !== since[index])
  return at >= 0 && parts[at] > since[at]
}

const nameKey = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '')

const namesOf = (item) => [
  ...item.names,
  ...[...item.text.matchAll(/`([^`]+)`/g)].map((match) => match[1])
]

export function whatsNew(catalog, { name, since } = {}) {
  if (!catalog.available) return NOT_AVAILABLE
  const history = catalog.whatsNew?.()
  if (!history?.releases) return NO_NOTES
  const from = since ? partsOf(since) : null
  if (since && !from)
    return { ok: false, available: true, reason: `"${since}" is not a version such as 6.0.0.` }
  const wanted = name ? nameKey(name) : ''
  const releases = history.releases
    .filter((release) => !from || isNewer(release.version, from))
    .map((release) => ({
      ...release,
      released: Boolean(release.date),
      items: release.items.filter(
        (item) => !wanted || namesOf(item).some((entry) => nameKey(entry) === wanted)
      )
    }))
    .filter((release) => release.items.length)
  return {
    ok: true,
    available: true,
    installed: catalog.version,
    page: history.page,
    count: releases.reduce((total, release) => total + release.items.length, 0),
    releases,
    hint: releases.length
      ? 'Apply `todo` for every item whose `who` matches the app, breaking items first. The step by step for 6.0 is MIGRATION_V6.md in the @aziontech/ui package.'
      : 'No release note matches. Call it without arguments for every version.'
  }
}
