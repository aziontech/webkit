import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const BLOCKS = join(dirname(fileURLToPath(import.meta.url)), '../../blocks')

const WITH_METRICS = [
  'dashboard/dashboard-home/parts/summary-zones.vue',
  'detail/detail-dns-zone/detail-dns-zone.vue',
  'detail/detail-domains-card/detail-domains-card.vue',
  'detail/detail-invocations/parts/invocation-summary-card.vue',
  'detail/detail-resource/detail-resource.vue',
  'detail/detail-resource/parts/application-build-page.vue',
  'detail/detail-resource/parts/first-deploy-service-card.vue',
  'detail/detail-resource/parts/resource-build-page.vue',
  'detail/detail-resource/parts/resource-tab-bar.vue',
  'detail/detail-resource/parts/summary-subject-band.vue',
  'detail/detail-resource/variants/application.vue',
  'detail/detail-resource/variants/resource-versions.vue',
  'detail/detail-resource/variants/service-overview.vue',
  'edit/edit-function/edit-function.vue',
  'edit/edit-resource/edit-resource.vue',
  'edit/edit-resource/parts/deployable-settings-page.vue',
  'shell/shell-console/variants/detail-page.vue',
  'view/view-card/parts/application-actions.vue',
  'view/view-rule-list/view-rule-list.vue',
  'view/view-table/parts/resource-row-actions.vue'
]

const LOGS_ONLY = {
  'detail/detail-deployment-logs/parts/deployment-details-card.vue': 'a deployment',
  'detail/detail-resource/variants/policy.vue': 'a firewall policy',
  'edit/edit-resource/parts/data-stream-page.vue': 'a data stream',
  'edit/edit-resource/parts/policy-settings-page.vue': 'a firewall policy',
  'edit/edit-resource/parts/settings-tab-page.vue': 'the settings of a policy or a WAF',
  'edit/edit-resource/parts/waf-settings-page.vue': 'a WAF',
  'edit/edit-resource/variants/unsaved-changes.vue': 'the settings of a policy or a WAF',
  'view/view-connectors/parts/connector-form.vue': 'a connector',
  'view/view-connectors/parts/connector-row-actions.vue': 'a connector',
  'view/view-custom-pages/parts/custom-page-form.vue': 'a custom page',
  'view/view-custom-pages/parts/custom-page-row-actions.vue': 'a custom page',
  'view/view-file-browser/parts/bucket-table.vue': 'a bucket',
  'view/view-file-browser/parts/path-header.vue': 'a bucket',
  'view/view-network-lists/parts/network-list-detail.vue': 'a network list',
  'view/view-network-lists/parts/network-list-row-actions.vue': 'a network list',
  'view/view-query-editor/view-query-editor.vue': 'a database',
  'view/view-revocation-lists/parts/revocation-list-detail.vue': 'a revocation list',
  'view/view-revocation-lists/parts/revocation-list-row-actions.vue': 'a revocation list',
  'view/view-table/parts/deployments-table.vue': 'a deployment',
  'view/view-waf-tuning/parts/waf-actions.vue': 'a WAF'
}

const WITHOUT_LOGS = {
  'account/account-billing/account-billing.vue': 'an account page',
  'account/account-user-profile/account-user-profile.vue': 'an account page',
  'dashboard/dashboard-analytics/parts/metrics-page.vue': 'a view of many resources',
  'detail/detail-environment/parts/environment-tab-bar.vue':
    'an environment is configuration, its deployments have the logs',
  'detail/detail-resource/variants/first-deploy.vue': 'nothing is deployed, so there are no logs',
  'detail/detail-version/parts/version-tab-bar.vue':
    'a version serves no traffic until a deployment publishes it',
  'account/account-billing/parts/billing-payment-methods.vue': 'a payment method serves no traffic',
  'account/account-deployment-settings/parts/deployment-settings-table.vue':
    'a deployment setting is configuration, its deployments have the logs',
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

const SAMPLE_PAGE = 'view/view-events-explorer/sample.ts'
const MENUS =
  /<(ResourceActions|PageTabs|ResourceTabBar|SettingsTabPage|SummarySubjectBand)\b((?:=>|[^>])*)>/g
const ITEM = /\bvalue[:=]\s*['"](?:logs|metrics|events)['"][^{}>]*az-real-time-/
const RULE = 'rules/azion-ui-navigation-levels.md'

const filesOf = (dir, ending) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return filesOf(path, ending)
    return entry.name.endsWith(ending) ? [path] : []
  })

const nameOf = (file) => relative(BLOCKS, file).split(sep).join('/')
const read = (name) => readFileSync(join(BLOCKS, name), 'utf8')
const sources = (ending) => filesOf(BLOCKS, ending).map(nameOf)

function linksOf(source) {
  const attributes = [...source.matchAll(MENUS)].map(([, , text]) => text)
  return {
    drawsMenu: attributes.length > 0 || source.includes('az-ellipsis'),
    logs: attributes.some((text) => /\s:?logs-href="/.test(text)),
    metrics: attributes.some((text) => /\s:?metrics-href="/.test(text)),
    byHand: ITEM.test(source)
  }
}

const filesWith = (test) => sources('.vue').filter((name) => test(linksOf(read(name))))

test('every block menu is listed by the links it offers', () => {
  const listed = [
    ...WITH_METRICS,
    ...Object.keys(LOGS_ONLY),
    ...CARDS_UNDER_TABS,
    ...Object.keys(WITHOUT_LOGS)
  ]
  assert.deepEqual(
    filesWith((links) => links.drawsMenu),
    [...new Set(listed)].sort(),
    `a … menu is missing from the lists or gone: pass logs-href when Real-Time Events has the resource and metrics-href when Real-Time Metrics can filter by it, or list the file with its reason (${RULE})`
  )
})

test('the menus with logs pass logs-href, and no other menu does', () => {
  assert.deepEqual(
    filesWith((links) => links.logs),
    [...WITH_METRICS, ...Object.keys(LOGS_ONLY)].sort()
  )
})

test('only the resources Real-Time Metrics can filter by pass metrics-href', () => {
  assert.deepEqual(
    filesWith((links) => links.metrics),
    [...WITH_METRICS].sort()
  )
})

test('no block writes View logs or View metrics as an item of its own', () => {
  assert.deepEqual(
    [...sources('.vue'), ...sources('.ts')].filter(
      (name) => name !== SAMPLE_PAGE && linksOf(read(name)).byHand
    ),
    []
  )
})

test('a tab bar with a menu names it', () => {
  const unnamed = sources('.vue').filter((name) =>
    [...read(name).matchAll(MENUS)].some(
      ([, tag, text]) =>
        /^(?:PageTabs|ResourceTabBar|SettingsTabPage)$/.test(tag) &&
        /\s:menu="|\s:?logs-href="|\s:?metrics-href="/.test(text) &&
        !/\s:?menu-label="/.test(text)
    )
  )
  assert.deepEqual(unnamed, [])
})

test('no tab bar draws a … menu by hand, and no card under the tabs repeats the menu', () => {
  const byHand = sources('.vue').filter((name) =>
    [...read(name).matchAll(/<PageTabs\b[\s\S]*?<\/PageTabs>/g)].some(([bar]) =>
      bar.includes('az-ellipsis')
    )
  )
  assert.deepEqual(byHand, [])
  assert.deepEqual(
    CARDS_UNDER_TABS.filter((name) => /:menu="|logsHref|metricsHref/.test(read(name))),
    []
  )
})

test('only the Metrics page has View logs as a button, worded like the menu', () => {
  const words = [...sources('.vue'), ...sources('.ts')].filter((name) =>
    /\bview(?:Logs|Metrics)\b/.test(read(name))
  )
  assert.deepEqual(
    words.filter((name) => !name.startsWith('dashboard/dashboard-analytics/')),
    []
  )
  assert.match(read('dashboard/dashboard-analytics/analytics-copy.ts'), /\bviewLogs: 'View logs'/)
})

const linksTo = (path) =>
  [...sources('.vue'), ...sources('.ts')].flatMap((name) =>
    [
      ...read(name).matchAll(
        new RegExp(`/${path}\\?(?:\\$\\{new URLSearchParams\\(\\{[^}]*\\}\\)\\}|[^"'\`])*`, 'g')
      )
    ].map(([link]) => `${name}: ${link}`)
  )

test('the links of the previews open the last 15 minutes of logs', () => {
  assert.deepEqual(
    linksTo('real-time-events').filter(
      (link) => !/(?:period=15m|period: '15m' \}\)\})$/.test(link)
    ),
    []
  )
})

test('the links of the previews open the metrics of a product, filtered to one resource', () => {
  const links = linksTo('real-time-metrics')
  assert.ok(links.length)
  assert.deepEqual(
    links.filter(
      (link) => !/product(?:=|: ')(?:applications|functions|dns)(?:&\w+=|', \[?\w+\]?: )/.test(link)
    ),
    []
  )
})

test('the check itself reads the links of a menu and an item written by hand', () => {
  const none = { drawsMenu: true, logs: false, metrics: false, byHand: false }
  assert.deepEqual(linksOf('<ResourceActions :items="items" />'), none)
  assert.deepEqual(linksOf('<ResourceActions :logs-href="logsHref?.(row)" />'), {
    ...none,
    logs: true
  })
  assert.deepEqual(linksOf('<PageTabs @change="() => go()" :metrics-href="metricsHref">'), {
    ...none,
    metrics: true
  })
  const item = "[{ value: 'logs', label: 'Logs', icon: 'az az-real-time-events' }]"
  assert.equal(linksOf(item).byHand, true)
  assert.equal(linksOf("[{ value: 'logs', label: 'Logs' }]").byHand, false)
})
