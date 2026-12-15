import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const REPO = join(ROOT, '../..')
const DEMOS = join(REPO, 'apps/demos/src')

const STATE_WORDS = [
  'Active',
  'Inactive',
  'Live',
  'Ready',
  'Running',
  'Queued',
  'Deploying',
  'Deployed',
  'Building',
  'Build failed',
  'Failed',
  'Skipped',
  'Completed',
  'Draft',
  'Archived',
  'Enabled',
  'Disabled',
  'Expired',
  'Revoked',
  'Paid',
  'Overdue',
  'Open',
  'Solved',
  'Closed',
  'Installed',
  'Update available'
]
const RESULT_WORDS = ['Allowed', 'Blocked', 'Clean', 'Suspicious', 'Malicious']

const STATE_EXPRESSION = /\b(?:status|state)\w*|\b(?:stepTags?|STEP_TAGS|tagFor)\b/i
const ELEMENT = /<(Tag|TableCellStatus)\b((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/gs

const NOT_A_STATE = new Map([
  [
    'blocks/create/create-deploy-success/create-deploy-success.vue',
    'Created or Bound is what the deploy did to the resource, a result'
  ],
  [
    'blocks/detail/detail-version/parts/version-bar.vue',
    'Editable or Read-only is the mode of the page, not the version state'
  ],
  [
    'src/blocks/create-deploy-success.vue',
    'the demo copy of create-deploy-success: Created or Bound is a result'
  ],
  [
    'src/blocks/detail-version-version-bar.vue',
    'the demo copy of the version bar: Editable or Read-only is a mode'
  ]
])

function vueFiles(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return vueFiles(path)
    return entry.name.endsWith('.vue') ? [path] : []
  })
}

const sources = () =>
  [
    ...vueFiles(join(ROOT, 'blocks')).map((file) => [file, relative(ROOT, file)]),
    ...vueFiles(join(ROOT, 'examples'))
      .filter((file) => !file.includes(`${join('examples', 'tag')}`))
      .map((file) => [file, relative(ROOT, file)]),
    ...vueFiles(DEMOS).map((file) => [file, relative(join(REPO, 'apps/demos'), file)])
  ].map(([file, name]) => [name, readFileSync(file, 'utf8')])

const lineOf = (source, index) => source.slice(0, index).split('\n').length
const quoted = (words) => new RegExp(`(?:"|'|\`)(?:${words.join('|')})(?:"|'|\`|:)`)

function elements(source) {
  return [...source.matchAll(ELEMENT)].map((match) => {
    const [, tag, attributes, selfClosing] = match
    const end = selfClosing
      ? match.index + match[0].length
      : source.indexOf(`</${tag}>`, match.index)
    return {
      tag,
      attributes,
      body: source.slice(match.index + match[0].length, end),
      index: match.index
    }
  })
}

const PENDING = new Set([
  'blocks/account/account-user-profile/parts/profile-notifications-tab.vue',
  'blocks/create/create-deploy-progress-dialog/create-deploy-progress-dialog.vue',
  'blocks/dashboard/dashboard-executive-summary/parts/goals-card.vue',
  'blocks/dashboard/dashboard-home/parts/summary-zones.vue',
  'blocks/dashboard/dashboard-scan-results/parts/held-flagged-card.vue',
  'blocks/dashboard/dashboard-scan-results/parts/submissions-table.vue',
  'blocks/dashboard/dashboard-security/parts/actor-requests-card.vue',
  'blocks/detail/detail-deployment-logs/detail-deployment-logs.vue',
  'blocks/detail/detail-deployment-logs/parts/deployment-logs-card.vue',
  'blocks/detail/detail-deployment-logs/variants/in-create-flow-error.vue',
  'blocks/detail/detail-dns-zone/parts/import-zone-file-drawer.vue',
  'blocks/detail/detail-resource/variants/first-deploy.vue',
  'blocks/detail/detail-ticket/detail-ticket.vue',
  'blocks/detail/detail-version/parts/version-history.vue',
  'blocks/detail/detail-version/parts/version-switcher.vue',
  'blocks/state/state-async-submit/parts/deployment-logs-card.vue',
  'blocks/state/state-async-submit/state-async-submit.vue',
  'blocks/view/view-card/parts/application-fields.vue',
  'blocks/view/view-connectors/parts/connector-form.vue',
  'blocks/view/view-marketplace/parts/solution-page.vue',
  'src/blocks/account-user-profile-profile-notifications-tab.vue',
  'src/blocks/async-submit-deployment-logs-card.vue',
  'src/blocks/async-submit.vue',
  'src/blocks/detail-deployment-logs-deployment-logs-card.vue',
  'src/blocks/detail-deployment-logs.vue',
  'src/blocks/detail-ticket.vue',
  'src/blocks/view-card-application-fields.vue',
  'src/blocks/view-connectors-connector-form.vue',
  'src/blocks/view-marketplace-parts-solution-page.vue'
])
const pendingFindings = []
const pending = (entries) => {
  pendingFindings.push(...entries)
  return entries.filter((entry) => !PENDING.has(entry.replace(/:\d+$/, '')))
}

test('the state of a resource is a StatusIndicator, never a Tag', () => {
  const found = []
  for (const [name, source] of sources()) {
    if (NOT_A_STATE.has(name)) continue
    for (const { tag, attributes, body, index } of elements(source)) {
      if (tag !== 'Tag') continue
      const literal = quoted(STATE_WORDS).test(attributes) || STATE_WORDS.includes(body.trim())
      const bound = STATE_EXPRESSION.test(attributes) || /\{\{[^}]*\b(?:status|state)\b/i.test(body)
      if (literal || bound) found.push(`${name}:${lineOf(source, index)}`)
    }
  }
  assert.deepEqual(
    pending(found),
    [],
    'render a resource state with StatusIndicator (TableCellStatus in a table cell); a Tag is for a category or a result'
  )
})

test('a result or a category is a Tag, never TableCellStatus', () => {
  const found = []
  for (const [name, source] of sources()) {
    for (const { tag, attributes, index } of elements(source)) {
      if (tag !== 'TableCellStatus') continue
      const category =
        /:(?:icon|variant)=/.test(attributes) || /\b(?:verdict|outcome|type\w*)\b/.test(attributes)
      if (category || quoted(RESULT_WORDS).test(attributes))
        found.push(`${name}:${lineOf(source, index)}`)
    }
  }
  assert.deepEqual(pending(found), [], 'render a result or a category with a Tag size="medium"')
})

const folderOf = (name) =>
  name.startsWith('blocks/') ? name.split('/').slice(0, 3).join('/') : dirname(name)

test('an action never hides behind a Link or a button with a placeholder href', () => {
  const all = sources()
  const found = []
  for (const [name, source] of all) {
    const folder = folderOf(name)
    const nearby = all.filter(([other]) => folderOf(other) === folder).map(([, text]) => text)
    for (const match of source.matchAll(
      /<(Link|Button|TableCellLink|a)\b[^>]*?\shref="#([^"]*)"/gs
    )) {
      const [, , anchor] = match
      if (anchor && nearby.some((text) => text.includes(`id="${anchor}"`))) continue
      found.push(`${name}:${lineOf(source, match.index)}`)
    }
  }
  assert.deepEqual(
    pending(found),
    [],
    'an empty value fixed by an action (Connect Git repository) is Button variant="link" that emits an event'
  )
})

test('the list of blocks waiting for their F13 port only shrinks', () => {
  const offenders = new Set(pendingFindings.map((entry) => entry.replace(/:\d+$/, '')))
  const fixed = [...PENDING].filter((file) => !offenders.has(file))
  assert.deepEqual(fixed, [], `Remove these fixed files from PENDING:\n${fixed.join('\n')}`)
})
