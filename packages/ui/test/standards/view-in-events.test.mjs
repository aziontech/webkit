import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const BLOCKS = join(dirname(fileURLToPath(import.meta.url)), '../../blocks')

const WITH_EVENTS = [
  'dashboard/dashboard-home/parts/summary-zones.vue',
  'detail/detail-deployment-logs/parts/deployment-details-card.vue',
  'detail/detail-dns-zone/detail-dns-zone.vue',
  'detail/detail-domains-card/detail-domains-card.vue',
  'detail/detail-invocations/parts/invocation-summary-card.vue',
  'detail/detail-resource/parts/first-deploy-service-card.vue',
  'detail/detail-resource/resource-copy.ts',
  'detail/detail-resource/variants/policy.vue',
  'edit/edit-function/edit-function.vue',
  'edit/edit-resource/lib/resource-copy.ts',
  'edit/edit-resource/parts/data-stream-page.vue',
  'view/view-card/parts/application-actions.vue',
  'view/view-connectors/parts/connector-form.vue',
  'view/view-connectors/parts/connector-row-actions.vue',
  'view/view-custom-pages/parts/custom-page-form.vue',
  'view/view-custom-pages/parts/custom-page-row-actions.vue',
  'view/view-file-browser/parts/bucket-table.vue',
  'view/view-file-browser/parts/path-header.vue',
  'view/view-network-lists/parts/network-list-detail.vue',
  'view/view-network-lists/parts/network-list-row-actions.vue',
  'view/view-query-editor/lib/query-editor-copy.ts',
  'view/view-revocation-lists/parts/revocation-list-detail.vue',
  'view/view-revocation-lists/parts/revocation-list-row-actions.vue',
  'view/view-rule-list/view-rule-list.vue',
  'view/view-table/parts/deployments-table.vue',
  'view/view-table/parts/resource-row-actions.vue',
  'view/view-waf-tuning/parts/waf-actions.vue'
]

const WITHOUT_EVENTS = {
  'account/account-billing/parts/billing-payment-methods.vue': 'a payment method serves no traffic',
  'account/account-deployment-settings/parts/deployment-settings-table.vue':
    'a deployment setting is configuration, its deployments have the events',
  'account/account-hierarchy/parts/hierarchy-resources-table.vue':
    'an account page that moves resources between accounts',
  'account/account-mfa-settings/parts/mfa-members-panel.vue': 'a member serves no traffic',
  'account/account-personal-tokens/parts/tokens-table.vue': 'a token serves no traffic',
  'account/account-team-permissions/account-team-permissions.vue': 'a team serves no traffic',
  'account/account-users/parts/users-table.vue': 'a user serves no traffic',
  'ai/ai-chat/parts/ai-chat-header.vue': 'a conversation is not a resource',
  'ai/ai-chat/parts/ai-chat-history-actions.vue': 'a conversation is not a resource',
  'create/create-drawer/variants/edit-domain.vue':
    'a stand-in row that opens the drawer, the list is detail/detail-domains-card',
  'dashboard/dashboard-analytics/parts/metric-card.vue': 'the menu of a chart',
  'dashboard/dashboard-breakdown/parts/spend-card.vue': 'the menu of a chart',
  'dashboard/dashboard-security/parts/security-card.vue': 'the menu of a chart',
  'detail/detail-customer/detail-customer.vue': 'a support customer is not a resource',
  'detail/detail-dns-zone/parts/dns-zone-records-tab.vue':
    'a record is part of its zone, whose page has the item',
  'detail/detail-resource/parts/resource-versions-table.vue':
    'a version serves no traffic until a deployment publishes it',
  'detail/detail-resource/parts/summary-subject-band.vue': 'draws the menu its card passes',
  'detail/detail-resource/variants/first-deploy.vue': 'nothing is deployed, so there are no events',
  'detail/detail-ticket/parts/ticket-header-actions.vue': 'a ticket is not a resource',
  'edit/edit-resource/parts/deployable-domains-group.vue':
    'a form row of the settings of a resource',
  'edit/edit-schema/parts/schema-columns-table.vue': 'a column is part of its table',
  'edit/edit-variables/parts/variables-list.vue': 'a variable serves no traffic',
  'settings/settings-api-key/parts/provider-row.vue': 'a key serves no traffic',
  'settings/settings-canned-responses/parts/responses-table.vue': 'a saved reply is text',
  'shell/shell-ai-chat/shell-ai-chat.vue': 'a conversation is not a resource',
  'view/view-events-explorer/parts/investigation-tabs.vue': 'the Events page itself',
  'view/view-events-explorer/parts/sample-console.vue': 'the sample page behind the panel',
  'view/view-file-browser/parts/file-row-actions.vue':
    'a file is part of its bucket, whose page has the item',
  'view/view-query-editor/parts/history-sidebar.vue': 'a past query is text',
  'view/view-query-editor/parts/tables-sidebar.vue':
    'a table is part of its database, whose page has the item'
}

const CARDS_UNDER_TABS = [
  'detail/detail-resource/parts/application-build-overview.vue',
  'detail/detail-resource/parts/application-overview.vue',
  'detail/detail-resource/parts/resource-summary-card.vue',
  'detail/detail-resource/parts/service-summary-card.vue'
]

const TABS_WITHOUT_EVENTS = {
  'account/account-billing/account-billing.vue': 'an account page',
  'account/account-user-profile/account-user-profile.vue': 'an account page',
  'dashboard/dashboard-analytics/parts/metrics-page.vue': 'a view of many resources',
  'detail/detail-environment/parts/environment-tab-bar.vue':
    'an environment is configuration, its deployments have the events',
  'detail/detail-version/parts/version-tab-bar.vue':
    'a version serves no traffic until a deployment publishes it'
}

const TABS = /<(PageTabs|ResourceTabBar|SettingsTabPage)\b([^>]*(?:=>[^>]*)*)>/g
const MENU = /az-ellipsis|<ResourceActions|<TableCellActions|<SummarySubjectBand/
const ACTIONS = /<ResourceActions\b((?:=>|[^>])*)>/g
const EVENTS_HREF = /:events-href="[^"]*eventsHref[^"]*"/
const ICON = 'az az-real-time-events'
const TEMPLATE_ITEM =
  /<(DropdownMenu(?:\.|)Item)\b([^>]*\bvalue="events"[^>]*)>([\s\S]*?)<\/\1>\s*(<[^\s>]+)/g
const DATA_ITEM = /\{\s*value: 'events',([^{}]*)\}\s*(\S)/g
const HELPER_ITEM = /\.\.\.eventsMenuItem\([^()]*\)\s*(\S)/g

const filesOf = (dir, ending) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return filesOf(path, ending)
    return entry.name.endsWith(ending) ? [path] : []
  })

const nameOf = (file) => relative(BLOCKS, file).split(sep).join('/')
const read = (name) => readFileSync(join(BLOCKS, name), 'utf8')

function faultsOf(source) {
  const items = [
    ...[...source.matchAll(TEMPLATE_ITEM)].map(([, , attributes, body, next]) => ({
      icon: body.includes(ICON),
      label: attributes.includes(':label="copy.viewInEvents"'),
      link: /:href="eventsHref/.test(attributes),
      last: /^<\/DropdownMenu\.?Group/.test(next)
    })),
    ...[...source.matchAll(DATA_ITEM)].map(([, fields, next]) => ({
      icon: fields.includes(`icon: '${ICON}'`),
      label: /label: copy\.(?:value\.)?viewInEvents/.test(fields),
      link: /\bhref(?:: (?:props\.)?eventsHref)?\s*$/.test(fields),
      last: next === ']'
    })),
    ...[...source.matchAll(HELPER_ITEM)].map(([, next]) => ({
      icon: true,
      label: true,
      link: true,
      last: next === ']'
    }))
  ]
  const linked = [...source.matchAll(ACTIONS)].some(([, attributes]) =>
    EVENTS_HREF.test(attributes)
  )
  if (!items.length && !linked) return ['has no View in Events item']
  if (items.length && linked) return ['writes the item ResourceActions already adds']
  return items.flatMap((item) => [
    ...(item.icon ? [] : [`does not wear the ${ICON} icon`]),
    ...(item.label ? [] : ['does not read copy.viewInEvents']),
    ...(item.link ? [] : ['is not a link to eventsHref']),
    ...(item.last ? [] : ['is not the last item of its group'])
  ])
}

test('every block menu is listed as one that offers View in Events or one that does not', () => {
  const menus = filesOf(BLOCKS, '.vue')
    .filter((file) => MENU.test(readFileSync(file, 'utf8')))
    .map(nameOf)
  const listed = [...WITH_EVENTS, ...CARDS_UNDER_TABS, ...Object.keys(WITHOUT_EVENTS)]
  assert.deepEqual(
    menus.filter((name) => !listed.includes(name)).sort(),
    [],
    'a new … menu: when its page or row is a resource with events, pass events-href to ResourceActions and list the file in WITH_EVENTS; otherwise list it in WITHOUT_EVENTS with the reason (rules/azion-ui-navigation-levels.md)'
  )
  assert.deepEqual(
    listed.filter((name) => !menus.includes(name) && !WITH_EVENTS.includes(name)).sort(),
    [],
    'WITHOUT_EVENTS names a file that has no … menu any more'
  )
})

test('every resource menu offers View in Events last among its everyday items, as the same link', () => {
  const faults = WITH_EVENTS.flatMap((name) =>
    faultsOf(read(name)).map((fault) => `${name} ${fault}`)
  )
  assert.deepEqual(faults, [])
})

test('every tabbed resource has its one … menu on the tabs line, with View in Events', () => {
  const faults = filesOf(BLOCKS, '.vue').flatMap((file) => {
    const name = nameOf(file)
    const source = readFileSync(file, 'utf8')
    if (Object.hasOwn(TABS_WITHOUT_EVENTS, name)) return []
    return [...source.matchAll(TABS)].flatMap(([, tag, attributes]) => [
      ...(/:menu="/.test(attributes) ? [] : [`${name}: ${tag} has no :menu`]),
      ...(/:?menu-label="/.test(attributes) ? [] : [`${name}: ${tag} has no menu-label`])
    ])
  })
  assert.deepEqual(
    faults,
    [],
    'pass the … menu of the resource to its tab bar, or list the file in TABS_WITHOUT_EVENTS with the reason (rules/azion-ui-navigation-levels.md)'
  )
})

test('no tab bar draws a … menu by hand, and no card under the tabs repeats the menu', () => {
  const byHand = filesOf(BLOCKS, '.vue')
    .filter((file) =>
      [...readFileSync(file, 'utf8').matchAll(/<PageTabs\b[\s\S]*?<\/PageTabs>/g)].some(([bar]) =>
        bar.includes('az-ellipsis')
      )
    )
    .map(nameOf)
  assert.deepEqual(byHand, [])
  assert.deepEqual(
    CARDS_UNDER_TABS.filter((name) => /:menu="|viewInEvents|eventsHref/.test(read(name))),
    []
  )
})

test('a menu left out of View in Events does not offer it', () => {
  const offering = Object.keys(WITHOUT_EVENTS).filter((name) => {
    const source = read(name)
    return (
      /viewInEvents|eventsMenuItem/.test(source.replace(/eventsHref/g, '')) ||
      [...source.matchAll(ACTIONS)].some(([, attributes]) => attributes.includes('events-href'))
    )
  })
  assert.deepEqual(offering, [])
})

test('View in Events is a menu item, never a button, outside Metrics', () => {
  const buttons = filesOf(BLOCKS, '.vue')
    .map(nameOf)
    .filter((name) => !name.startsWith('dashboard/dashboard-analytics/'))
    .filter((name) => /<(?:Icon)?Button\b[^>]*viewInEvents/.test(read(name)))
  assert.deepEqual(buttons, [])
})

test('every block words it View in Events', () => {
  const wordings = filesOf(BLOCKS, '.ts').flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(/\bviewInEvents: (.+?),?$/gm)].map(
      ([, text]) => `${nameOf(file)}: ${text}`
    )
  )
  assert.deepEqual(
    wordings.filter((line) => !line.endsWith(": 'View in Events'")),
    []
  )
})

test('the links of the previews open the last 15 minutes', () => {
  const links = filesOf(BLOCKS, '.vue').flatMap((file) =>
    [
      ...readFileSync(file, 'utf8').matchAll(
        /\/real-time-events\?(?:\$\{new URLSearchParams\(\{[^}]*\}\)\}|[^"'`])*/g
      )
    ].map(([link]) => `${nameOf(file)}: ${link}`)
  )
  assert.deepEqual(
    links.filter((link) => !/(?:period=15m|period: '15m' \}\)\})$/.test(link)),
    []
  )
})

test('the check itself fails on a missing, reworded or misplaced item', () => {
  const item = (attributes, after) =>
    `<DropdownMenuGroup><DropdownMenuItem value="events" ${attributes}><i class="${ICON}" /></DropdownMenuItem>${after}</DropdownMenuGroup>`
  const good = ':label="copy.viewInEvents" :href="eventsHref"'
  assert.deepEqual(faultsOf(item(good, '')), [])
  assert.deepEqual(faultsOf('<DropdownMenuGroup />'), ['has no View in Events item'])
  const shared = '<ResourceActions :name="row.name" :events-href="eventsHref?.(row)" />'
  assert.deepEqual(faultsOf(shared), [])
  assert.deepEqual(faultsOf('<ResourceActions :name="row.name" />'), ['has no View in Events item'])
  assert.deepEqual(faultsOf(shared + item(good, '')), [
    'writes the item ResourceActions already adds'
  ])
  assert.deepEqual(faultsOf(item('label="Events" :href="eventsHref"', '')), [
    'does not read copy.viewInEvents'
  ])
  assert.deepEqual(faultsOf(item(good, '<DropdownMenuItem value="edit" />')), [
    'is not the last item of its group'
  ])
  assert.deepEqual(faultsOf(`[{ value: 'events', label: copy.value.viewInEvents }]`), [
    `does not wear the ${ICON} icon`,
    'is not a link to eventsHref'
  ])
})
