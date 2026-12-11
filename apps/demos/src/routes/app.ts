import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'

import { findDeploymentPath } from '../lib/application-deployment'
import { findDomain } from '../lib/domains'
import { resources } from '../lib/store'
import { findWorkload } from '../lib/workloads'
import { openGroupCreate, openWorkspaceCreate } from '../lib/workspaces'

const RESOURCES = 'Resources'
const SUPPORT = 'Support'
const FIRST_RESOURCE = '/app/resources/1020655'

const consoleShell = () => import('../components/console-shell.vue')

const assistantPage = () =>
  Promise.all([
    import('../pages/ai-chat-page.vue'),
    import('../components/copilot-history.vue')
  ]).then(([page]) => page)

const tableViewPage = () => import('../pages/table-view-page.vue')

const WORKLOADS = 'Workloads'

const workloadTitle = (route: RouteLocationNormalized) => {
  const name = String(route.params.name ?? '')
  return [findWorkload(name)?.name ?? name, WORKLOADS].filter(Boolean).join(' - ')
}

const workloadBreadcrumbs = (route: RouteLocationNormalized) => [
  { label: WORKLOADS, href: '/app/workloads' },
  { label: String(route.params.name ?? '') }
]

const deploymentTitle = (route: RouteLocationNormalized) =>
  [String(route.params.id ?? ''), 'Deployments', workloadTitle(route)].filter(Boolean).join(' - ')

const deploymentBreadcrumbs = (route: RouteLocationNormalized) => {
  const name = String(route.params.name ?? '')
  return [
    { label: WORKLOADS, href: '/app/workloads' },
    { label: name, href: `/app/workloads/${name}` },
    { label: 'Deployments', href: `/app/workloads/${name}?tab=deployments` },
    { label: String(route.params.id ?? '') }
  ]
}

const APPLICATIONS = 'Applications'

const FUNCTIONS = 'Functions'

const functionTitle = (title: string) => (route: RouteLocationNormalized) =>
  [title, String(route.params.name ?? ''), FUNCTIONS].filter(Boolean).join(' - ')

const applicationTitle = (title: string) => (route: RouteLocationNormalized) =>
  [title, String(route.params.name ?? ''), APPLICATIONS].filter(Boolean).join(' - ')

const applicationDeploymentBreadcrumbs = (route: RouteLocationNormalized) => {
  const name = String(route.params.name ?? '')
  return [
    { label: APPLICATIONS, href: '/app/applications' },
    { label: name, href: `/app/applications/${name}` },
    { label: 'Deployments', href: `/app/applications/${name}/deployments` },
    { label: String(route.params.id ?? '') }
  ]
}

const resourceTitle = (title: string) => (route: RouteLocationNormalized) => {
  const id = String(route.params.id ?? '')
  const name = resources.value.find((resource) => resource.id === id)?.name ?? id
  return [title, name, RESOURCES].filter(Boolean).join(' - ')
}

async function ticketTitle(route: RouteLocationNormalized): Promise<string> {
  const { findTicket } = await import('../lib/support')
  const id = String(route.params.id ?? '')
  return [`#${id} ${findTicket(id)?.subject ?? ''}`.trim(), SUPPORT].join(' - ')
}

async function customerTitle(route: RouteLocationNormalized): Promise<string> {
  const { findCustomer } = await import('../lib/support')
  const id = String(route.params.id ?? '')
  return [findCustomer(id)?.name ?? id, SUPPORT].filter(Boolean).join(' - ')
}

const routes: RouteRecordRaw[] = [
  {
    path: '/app/onboarding',
    name: 'onboarding',
    component: () => import('../pages/onboarding-form-page.vue'),
    meta: { shell: 'focused', title: 'Welcome' }
  },
  {
    path: '/app/onboarding/plan',
    name: 'onboarding-plan',
    component: () => import('../pages/onboarding-form-page.vue'),
    meta: { shell: 'focused', title: 'Choose a plan' }
  },
  {
    path: '/app/onboarding/profile',
    name: 'onboarding-profile',
    component: () => import('../pages/onboarding-form-page.vue'),
    meta: { shell: 'focused', title: 'Your profile' }
  },
  {
    path: '/app/resources/new',
    name: 'resource-create',
    component: () => import('../pages/single-page-create-page.vue'),
    meta: { shell: 'focused', title: `Create resource - ${RESOURCES}` }
  },
  {
    path: '/app/chat',
    name: 'chat',
    component: () => import('../pages/ai-chat-app-page.vue'),
    meta: { shell: 'focused', title: 'Chat' }
  },
  {
    path: '/app/chat/c/:chatId',
    name: 'chat-thread',
    component: () => import('../pages/ai-chat-app-page.vue'),
    meta: { shell: 'focused', title: 'Chat', example: '/app/chat/c/security-review' }
  },
  {
    path: '/app/support/tickets/new',
    name: 'support-ticket-create',
    component: () => import('../pages/support-create-ticket-page.vue'),
    meta: { shell: 'focused', title: `Create ticket - ${SUPPORT}` }
  },
  {
    path: '/app/create',
    name: 'create-hub',
    component: () => import('../pages/create-hub-page.vue'),
    meta: { shell: 'focused', title: 'Create' }
  },
  {
    path: '/app/create/templates/:id',
    name: 'create-deploy-template',
    component: () => import('../pages/create-deploy-template-page.vue'),
    meta: {
      shell: 'focused',
      title: 'Deploy a template - Create',
      example: '/app/create/templates/next-starter'
    }
  },
  {
    path: '/app/create/review',
    name: 'create-review',
    redirect: (to) => ({
      path: `/app/create/templates/${String(to.query.template || 'nuxt-ecommerce')}`,
      query: { step: 'form' }
    })
  },
  {
    path: '/app/create/success',
    name: 'create-success',
    component: () => import('../pages/create-success-page.vue'),
    meta: { shell: 'focused', title: 'Deployed - Create' }
  },
  {
    path: '/app/network-lists/new',
    name: 'network-list-create',
    component: () => import('../pages/access-list-create-page.vue'),
    meta: { shell: 'focused', title: 'Create access list - Network Lists' }
  },
  {
    path: '/app/states/edge-error',
    name: 'state-edge-error',
    component: () => import('../pages/edge-error-state-page.vue'),
    meta: { shell: 'focused', title: 'Edge error - States' }
  },
  {
    path: '/app',
    component: consoleShell,
    redirect: '/app/home',
    children: [
      {
        path: 'resources',
        name: 'resources',
        component: tableViewPage,
        meta: { title: RESOURCES }
      },
      {
        path: 'resources/:id/delete',
        name: 'resource-delete',
        components: {
          default: tableViewPage,
          dialog: () => import('../pages/delete-with-confirmation-page.vue')
        },
        meta: { title: resourceTitle('Delete'), example: `${FIRST_RESOURCE}/delete` }
      },
      {
        path: 'resources/:id',
        component: () => import('../pages/resource-page.vue'),
        children: [
          {
            path: '',
            name: 'resource',
            component: () => import('../pages/details-page.vue'),
            meta: { title: resourceTitle(''), example: FIRST_RESOURCE }
          },
          {
            path: 'edit',
            name: 'resource-edit',
            component: () => import('../pages/edit-resource-page.vue'),
            meta: { title: resourceTitle('Edit'), example: `${FIRST_RESOURCE}/edit` }
          }
        ]
      },
      {
        path: 'resources/:id/deploy',
        name: 'resource-deploy',
        component: () => import('../pages/async-submit-page.vue'),
        meta: { title: resourceTitle('Deploy'), example: `${FIRST_RESOURCE}/deploy` }
      },
      {
        path: 'network-lists',
        name: 'network-lists',
        component: () => import('../pages/network-lists-page.vue'),
        meta: {
          title: 'Network Lists',
          breadcrumbs: [{ label: 'Secure' }, { label: 'Network Lists' }]
        }
      },
      {
        path: 'settings/general',
        name: 'settings-general',
        component: () => import('../pages/settings-general-page.vue'),
        meta: {
          title: 'General - Organization',
          breadcrumbs: [{ label: 'Organization' }, { label: 'General' }]
        }
      },
      {
        path: 'settings',
        name: 'settings',
        redirect: { path: '/app/profile', query: { tab: 'preferences' } }
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('../pages/account-user-profile-page.vue'),
        meta: {
          title: 'Profile - Account',
          breadcrumbs: [{ label: 'Account' }, { label: 'Profile' }]
        }
      },
      {
        path: 'assistant',
        name: 'assistant',
        component: assistantPage,
        meta: { shell: 'copilot', title: 'Agent' }
      },
      {
        path: 'assistant/c/:chatId',
        name: 'assistant-chat',
        component: assistantPage,
        meta: { shell: 'copilot', title: 'Agent', example: '/app/assistant/c/security-review' }
      },
      {
        path: 'assistant/mcp-app',
        name: 'assistant-mcp-app',
        component: () => import('../pages/ai-chat-mcp-app-page.vue'),
        meta: { shell: 'copilot', title: 'Agent' }
      },
      {
        path: 'workloads',
        name: 'workloads',
        component: () => import('../pages/workloads-page.vue'),
        meta: { title: WORKLOADS, breadcrumbs: [{ label: 'Build' }, { label: WORKLOADS }] }
      },
      {
        path: 'workloads/:name',
        name: 'workload',
        component: () => import('../pages/ai-chat-drawer-page.vue'),
        meta: {
          title: workloadTitle,
          breadcrumbs: workloadBreadcrumbs,
          example: '/app/workloads/storefront'
        }
      },
      {
        path: 'workloads/:name/deployments/:id',
        name: 'workload-deployment',
        component: () => import('../pages/workload-deployment-page.vue'),
        meta: {
          title: deploymentTitle,
          breadcrumbs: deploymentBreadcrumbs,
          example: '/app/workloads/storefront/deployments/dep-1022655-1'
        }
      },
      {
        path: 'settings/api-keys',
        name: 'api-keys',
        component: () => import('../pages/settings-api-key-page.vue'),
        meta: {
          title: 'Integration keys - Organization',
          breadcrumbs: [{ label: 'Organization' }, { label: 'Integration keys' }]
        }
      },
      {
        path: 'support',
        name: 'support',
        component: () => import('../pages/support-inbox-page.vue'),
        meta: {
          title: `Tickets - ${SUPPORT}`,
          breadcrumbs: [{ label: SUPPORT }, { label: 'Tickets' }]
        }
      },
      {
        path: 'support/tickets/:id',
        name: 'support-ticket',
        component: () => import('../pages/support-ticket-page.vue'),
        meta: { title: ticketTitle, example: '/app/support/tickets/4812' }
      },
      {
        path: 'support/customers/:id',
        name: 'support-customer',
        component: () => import('../pages/support-customer-page.vue'),
        meta: { title: customerTitle, example: '/app/support/customers/cus_1042' }
      },
      {
        path: 'support/settings/canned-responses',
        name: 'support-canned-responses',
        component: () => import('../pages/support-canned-responses-page.vue'),
        meta: {
          title: `Canned responses - ${SUPPORT}`,
          breadcrumbs: [{ label: SUPPORT }, { label: 'Canned responses' }]
        }
      },
      {
        path: 'home',
        name: 'home',
        component: () => import('../pages/home-page.vue'),
        meta: {
          title: 'Home',
          breadcrumbs: [{ label: 'Home' }],
          home: true
        }
      },
      {
        path: 'settings/activity',
        name: 'overview-activity',
        component: () => import('../pages/overview-activity-page.vue'),
        meta: {
          title: 'Activity Feed - Settings',
          breadcrumbs: [{ label: 'Settings' }, { label: 'Activity Feed' }]
        }
      },
      {
        path: 'observe/dashboards',
        name: 'observe-dashboards',
        component: () => import('../pages/observe-dashboards-page.vue'),
        meta: {
          title: 'Dashboards - Observe',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Dashboards' }]
        }
      },
      {
        path: 'observe/analytics',
        name: 'observe-analytics',
        component: () => import('../pages/observe-analytics-page.vue'),
        meta: {
          title: 'Analytics - Observe',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Analytics' }]
        }
      },
      {
        path: 'observe/alerts',
        name: 'observe-alerts',
        component: () => import('../pages/observe-alerts-page.vue'),
        meta: {
          title: 'Alerts - Observe',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Alerts' }]
        }
      },
      {
        path: 'observe/events',
        name: 'observe-events',
        component: () => import('../pages/observe-events-page.vue'),
        meta: {
          title: 'Events - Observe',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Events' }]
        }
      },
      {
        path: 'observe/experience',
        name: 'observe-experience',
        component: () => import('../pages/observe-experience-page.vue'),
        meta: {
          title: 'Experience score - Observe',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Experience score' }]
        }
      },
      {
        path: 'observe/service-monitoring',
        name: 'observe-service-monitoring',
        component: () => import('../pages/observe-service-monitoring-page.vue'),
        meta: {
          title: 'Service monitoring - Observe',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Service monitoring' }]
        }
      },
      {
        path: 'observe/traffic',
        name: 'observe-traffic',
        component: () => import('../pages/observe-traffic-page.vue'),
        meta: {
          title: 'Traffic overview - Observe',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Traffic overview' }]
        }
      },
      {
        path: 'observe/executive-summary',
        name: 'observe-executive-summary',
        component: () => import('../pages/observe-executive-summary-page.vue'),
        meta: {
          title: 'Executive summary - Observe',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Executive summary' }]
        }
      },
      {
        path: 'secure/overview',
        name: 'secure-overview',
        component: () => import('../pages/secure-overview-page.vue'),
        meta: {
          title: 'Security overview - Secure',
          breadcrumbs: [{ label: 'Secure' }, { label: 'Security overview' }]
        }
      },
      {
        path: 'secure/scans',
        name: 'secure-scans',
        component: () => import('../pages/secure-scans-page.vue'),
        meta: {
          title: 'Scan results - Secure',
          breadcrumbs: [{ label: 'Secure' }, { label: 'Scan results' }]
        }
      },
      {
        path: 'secure/waf-tuning',
        name: 'secure-waf-tuning',
        component: () => import('../pages/secure-waf-tuning-page.vue'),
        meta: {
          title: 'WAF tuning - Secure',
          breadcrumbs: [{ label: 'Secure' }, { label: 'WAF tuning' }]
        }
      },
      {
        path: 'secure/rules',
        name: 'secure-rules',
        component: () => import('../pages/secure-rules-page.vue'),
        meta: {
          title: 'Rules - Secure',
          breadcrumbs: [{ label: 'Secure' }, { label: 'Rules' }]
        }
      },
      {
        path: 'secure/rules/new',
        name: 'secure-rule-create',
        components: {
          default: () => import('../pages/secure-rules-page.vue'),
          dialog: () => import('../pages/secure-rule-builder-page.vue')
        },
        meta: {
          title: 'Add rule - Rules - Secure',
          breadcrumbs: [
            { label: 'Secure' },
            { label: 'Rules', href: '/app/secure/rules' },
            { label: 'Add rule' }
          ]
        }
      },
      {
        path: 'secure/rules/:id/edit',
        name: 'secure-rule-edit',
        components: {
          default: () => import('../pages/secure-rules-page.vue'),
          dialog: () => import('../pages/secure-rule-builder-page.vue')
        },
        meta: {
          title: 'Edit rule - Rules - Secure',
          breadcrumbs: [
            { label: 'Secure' },
            { label: 'Rules', href: '/app/secure/rules' },
            { label: 'Edit rule' }
          ],
          example: '/app/secure/rules/re-www/edit'
        }
      },
      {
        path: 'applications',
        name: 'applications',
        component: () => import('../pages/applications-page.vue'),
        meta: {
          title: 'Applications',
          breadcrumbs: [{ label: 'Build' }, { label: 'Applications' }]
        }
      },
      {
        path: 'applications/:name',
        component: () => import('../pages/application-page.vue'),
        children: [
          {
            path: '',
            name: 'application',
            component: () => import('../pages/application-overview-page.vue'),
            meta: { title: applicationTitle(''), example: '/app/applications/storefront' }
          },
          {
            path: 'versions',
            name: 'application-versions',
            component: () => import('../pages/application-versions-page.vue'),
            meta: {
              title: applicationTitle('Versions'),
              example: '/app/applications/storefront/versions'
            }
          },
          {
            path: 'build',
            name: 'application-build',
            component: () => import('../pages/application-build-page.vue'),
            meta: {
              title: applicationTitle('Build'),
              example: '/app/applications/storefront/build'
            }
          },
          {
            path: 'deployments',
            name: 'application-deployments',
            component: () => import('../pages/application-deployments-page.vue'),
            meta: {
              title: applicationTitle('Deployments'),
              example: '/app/applications/storefront/deployments'
            }
          }
        ]
      },
      {
        path: 'applications/:name/versions/:versionId',
        name: 'application-version',
        component: () => import('../pages/application-version-page.vue'),
        meta: {
          title: (route: RouteLocationNormalized) =>
            [
              String(route.params.versionId ?? ''),
              'Versions',
              String(route.params.name ?? ''),
              APPLICATIONS
            ]
              .filter(Boolean)
              .join(' - '),
          breadcrumbs: (route: RouteLocationNormalized) => [
            { label: APPLICATIONS, href: '/app/applications' },
            {
              label: String(route.params.name ?? ''),
              href: `/app/applications/${String(route.params.name ?? '')}`
            },
            {
              label: 'Versions',
              href: `/app/applications/${String(route.params.name ?? '')}/versions`
            },
            { label: String(route.params.versionId ?? '') }
          ],
          example: '/app/applications/storefront/versions/ADA8FMMR'
        }
      },
      {
        path: 'applications/:name/deployments/:id',
        name: 'application-deployment',
        component: () => import('../pages/application-deployment-page.vue'),
        meta: {
          title: (route: RouteLocationNormalized) =>
            [
              String(route.params.id ?? ''),
              'Deployments',
              String(route.params.name ?? ''),
              APPLICATIONS
            ]
              .filter(Boolean)
              .join(' - '),
          breadcrumbs: applicationDeploymentBreadcrumbs,
          example: '/app/applications/storefront/deployments/dep-app-01-1'
        }
      },
      {
        path: 'deployments',
        name: 'deployments',
        component: () => import('../pages/deployments-page.vue'),
        meta: {
          title: 'Deployments',
          breadcrumbs: [{ label: 'Build' }, { label: 'Deployments' }]
        }
      },
      {
        path: 'deployments/:id',
        name: 'deployment',
        redirect: (to) => findDeploymentPath(to.params.id) ?? '/app/deployments'
      },
      {
        path: 'functions',
        name: 'functions',
        component: () => import('../pages/functions-page.vue'),
        meta: {
          title: FUNCTIONS,
          breadcrumbs: [{ label: 'Build' }, { label: FUNCTIONS }]
        }
      },
      {
        path: 'functions/:name',
        component: () => import('../pages/function-page.vue'),
        children: [
          {
            path: '',
            name: 'function',
            component: () => import('../pages/function-overview-page.vue'),
            meta: { title: functionTitle(''), example: '/app/functions/image-resizer' }
          },
          {
            path: 'code',
            name: 'function-code',
            component: () => import('../pages/function-editor-page.vue'),
            meta: { title: functionTitle('Code'), example: '/app/functions/image-resizer/code' }
          },
          {
            path: 'settings',
            name: 'function-settings',
            component: () => import('../pages/function-editor-page.vue'),
            meta: {
              title: functionTitle('Settings'),
              example: '/app/functions/image-resizer/settings'
            }
          }
        ]
      },
      {
        path: 'functions/:name/invocations',
        name: 'function-invocations',
        component: () => import('../pages/function-invocations-page.vue'),
        meta: {
          title: (route: RouteLocationNormalized) =>
            ['Invocations', String(route.params.name ?? ''), 'Functions']
              .filter(Boolean)
              .join(' - '),
          breadcrumbs: (route: RouteLocationNormalized) => [
            { label: FUNCTIONS, href: '/app/functions' },
            {
              label: String(route.params.name ?? ''),
              href: `/app/functions/${String(route.params.name ?? '')}`
            },
            { label: 'Invocations' }
          ],
          example: '/app/functions/image-resizer/invocations'
        }
      },
      {
        path: 'functions/:name/source',
        name: 'function-source',
        component: () => import('../pages/function-source-page.vue'),
        meta: {
          title: (route: RouteLocationNormalized) =>
            ['Source', String(route.params.name ?? ''), 'Functions'].filter(Boolean).join(' - '),
          breadcrumbs: (route: RouteLocationNormalized) => [
            { label: FUNCTIONS, href: '/app/functions' },
            {
              label: String(route.params.name ?? ''),
              href: `/app/functions/${String(route.params.name ?? '')}`
            },
            { label: 'Source' }
          ],
          example: '/app/functions/image-resizer/source'
        }
      },
      {
        path: 'functions/:name/get-started',
        name: 'function-get-started',
        component: () => import('../pages/function-get-started-page.vue'),
        meta: {
          title: (route: RouteLocationNormalized) =>
            ['Get started', String(route.params.name ?? ''), 'Functions']
              .filter(Boolean)
              .join(' - '),
          breadcrumbs: (route: RouteLocationNormalized) => [
            { label: FUNCTIONS, href: '/app/functions' },
            {
              label: String(route.params.name ?? ''),
              href: `/app/functions/${String(route.params.name ?? '')}`
            },
            { label: 'Get started' }
          ],
          example: '/app/functions/image-resizer/get-started'
        }
      },
      {
        path: 'workloads/:name/checklist',
        name: 'workload-checklist',
        component: () => import('../pages/workload-checklist-page.vue'),
        meta: {
          title: (route: RouteLocationNormalized) =>
            ['Production checklist', String(route.params.name ?? ''), 'Workloads']
              .filter(Boolean)
              .join(' - '),
          breadcrumbs: (route: RouteLocationNormalized) => [
            { label: 'Build' },
            { label: 'Workloads', href: '/app/workloads' },
            {
              label: String(route.params.name ?? ''),
              href: `/app/workloads/${String(route.params.name ?? '')}`
            },
            { label: 'Production checklist' }
          ],
          example: '/app/workloads/storefront/checklist'
        }
      },
      {
        path: 'marketplace',
        name: 'marketplace',
        redirect: '/app/marketplace/templates'
      },
      {
        path: 'marketplace/templates',
        name: 'marketplace-templates',
        component: () => import('../pages/create-templates-page.vue'),
        meta: {
          title: 'Templates - Marketplace',
          breadcrumbs: [{ label: 'Marketplace', href: '/app/marketplace' }, { label: 'Templates' }]
        }
      },
      {
        path: 'marketplace/integrations',
        name: 'marketplace-integrations',
        component: () => import('../pages/marketplace-page.vue'),
        meta: {
          title: 'Integrations - Marketplace',
          breadcrumbs: [
            { label: 'Marketplace', href: '/app/marketplace' },
            { label: 'Integrations' }
          ]
        }
      },
      {
        path: 'storage',
        name: 'object-storage',
        component: () => import('../pages/object-storage-page.vue'),
        meta: {
          title: 'Object Storage',
          breadcrumbs: [{ label: 'Build' }, { label: 'Object Storage' }]
        }
      },
      {
        path: 'storage/:bucket',
        name: 'object-storage-bucket',
        component: () => import('../pages/object-storage-bucket-page.vue'),
        meta: {
          title: (route: RouteLocationNormalized) =>
            [String(route.params.bucket ?? ''), 'Object Storage'].filter(Boolean).join(' - '),
          breadcrumbs: (route: RouteLocationNormalized) => [
            { label: 'Build' },
            { label: 'Object Storage', href: '/app/storage' },
            { label: String(route.params.bucket ?? '') }
          ],
          example: '/app/storage/acme-assets'
        }
      },
      {
        path: 'sql-database',
        name: 'sql-database',
        component: () => import('../pages/sql-database-page.vue'),
        meta: {
          title: 'SQL Database',
          breadcrumbs: [{ label: 'Build' }, { label: 'SQL Database' }]
        }
      },
      {
        path: 'sql-database/schema',
        name: 'sql-database-schema',
        component: () => import('../pages/sql-schema-page.vue'),
        meta: {
          title: 'Schema - SQL Database',
          breadcrumbs: [
            { label: 'Build' },
            { label: 'SQL Database', href: '/app/sql-database' },
            { label: 'Schema' }
          ]
        }
      },
      {
        path: 'variables',
        name: 'variables',
        component: () => import('../pages/variables-page.vue'),
        meta: {
          title: 'Variables',
          breadcrumbs: [{ label: 'Build' }, { label: 'Variables' }]
        }
      },
      {
        path: 'dns',
        name: 'dns-zones',
        component: () => import('../pages/dns-zones-page.vue'),
        meta: {
          title: 'Edge DNS',
          breadcrumbs: [{ label: 'Build' }, { label: 'Edge DNS' }]
        }
      },
      {
        path: 'dns/:zone',
        name: 'dns-zone',
        component: () => import('../pages/dns-zone-page.vue'),
        meta: {
          title: (route: RouteLocationNormalized) =>
            [String(route.params.zone ?? ''), 'Edge DNS'].filter(Boolean).join(' - '),
          breadcrumbs: (route: RouteLocationNormalized) => [
            { label: 'Build' },
            { label: 'Edge DNS', href: '/app/dns' },
            { label: String(route.params.zone ?? '') }
          ],
          example: '/app/dns/main-zone'
        }
      },
      {
        path: 'domains',
        name: 'domains',
        component: () => import('../pages/domains-page.vue'),
        meta: {
          title: 'Domains',
          breadcrumbs: [{ label: 'Build' }, { label: 'Domains' }]
        }
      },
      {
        path: 'domains/new',
        name: 'domain-create',
        components: {
          default: () => import('../pages/domains-page.vue'),
          dialog: () => import('../pages/domain-create-page.vue')
        },
        meta: {
          title: 'Create domain - Domains',
          breadcrumbs: [
            { label: 'Build' },
            { label: 'Domains', href: '/app/domains' },
            { label: 'Create domain' }
          ]
        }
      },
      {
        path: 'domains/:id',
        name: 'domain',
        component: () => import('../pages/domain-page.vue'),
        meta: {
          title: (route: RouteLocationNormalized) =>
            [findDomain(String(route.params.id ?? ''))?.domain, 'Domains']
              .filter(Boolean)
              .join(' - '),
          breadcrumbs: (route: RouteLocationNormalized) => [
            { label: 'Build' },
            { label: 'Domains', href: '/app/domains' },
            { label: findDomain(String(route.params.id ?? ''))?.domain ?? 'Not found' }
          ],
          example: '/app/domains/73120'
        }
      },
      {
        path: 'create/templates',
        name: 'create-templates',
        redirect: '/app/marketplace/templates'
      },
      {
        path: 'create/deploying',
        name: 'create-deploying',
        component: () => import('../pages/create-deploying-page.vue'),
        meta: {
          title: 'Deploying - Build',
          breadcrumbs: [{ label: 'Build' }, { label: 'Deploying' }]
        }
      },
      {
        path: 'create/import',
        name: 'create-import',
        component: () => import('../pages/create-import-page.vue'),
        meta: {
          title: 'Import a project - Build',
          breadcrumbs: [{ label: 'Build' }, { label: 'Import a project' }]
        }
      },
      {
        path: 'workloads/new',
        name: 'workload-add-domain',
        components: {
          default: () => import('../pages/workloads-page.vue'),
          dialog: () => import('../pages/workload-add-domain-page.vue')
        },
        meta: {
          title: 'Add domain - Workloads',
          breadcrumbs: [{ label: 'Workloads', href: '/app/workloads' }, { label: 'Add domain' }]
        }
      },
      {
        path: 'workloads/:name/deploy',
        name: 'workload-deploy',
        components: {
          default: () => import('../pages/ai-chat-drawer-page.vue'),
          dialog: () => import('../pages/workload-deploy-page.vue')
        },
        meta: {
          title: 'Deploy - Workloads',
          breadcrumbs: [{ label: 'Workloads', href: '/app/workloads' }, { label: 'Deploy' }],
          example: '/app/workloads/storefront/deploy'
        }
      },
      {
        path: 'assistant/approvals',
        name: 'assistant-approvals',
        component: () => import('../pages/assistant-approvals-page.vue'),
        meta: {
          shell: 'copilot',
          title: 'Agent',
          breadcrumbs: [{ label: 'Agent' }, { label: 'Approvals' }]
        }
      },
      {
        path: 'states/error',
        name: 'state-error',
        component: () => import('../pages/error-state-page.vue'),
        meta: {
          title: 'Error - States',
          breadcrumbs: [{ label: 'States' }, { label: 'Error' }]
        }
      },
      {
        path: 'states/first-use',
        name: 'state-first-use',
        component: () => import('../pages/first-use-state-page.vue'),
        meta: {
          title: 'First use - States',
          breadcrumbs: [{ label: 'States' }, { label: 'First use' }]
        }
      },
      {
        path: 'states/loading',
        name: 'state-loading',
        component: () => import('../pages/loading-state-page.vue'),
        meta: {
          title: 'Loading - States',
          breadcrumbs: [{ label: 'States' }, { label: 'Loading' }]
        }
      },
      {
        path: 'states/form-validation',
        name: 'state-form-validation',
        component: () => import('../pages/form-validation-state-page.vue'),
        meta: {
          title: 'Form validation - States',
          breadcrumbs: [{ label: 'States' }, { label: 'Form validation' }]
        }
      },
      {
        path: 'states/project-intake',
        name: 'state-project-intake',
        component: () => import('../pages/project-intake-state-page.vue'),
        meta: {
          title: 'Project intake - States',
          breadcrumbs: [{ label: 'States' }, { label: 'Project intake' }]
        }
      },
      {
        path: 'account/billing',
        name: 'account-billing',
        component: () => import('../pages/account-billing-page.vue'),
        meta: {
          title: 'Billing - Organization',
          breadcrumbs: [{ label: 'Organization' }, { label: 'Billing' }]
        }
      },
      {
        path: 'account/usage',
        name: 'account-usage',
        component: () => import('../pages/account-usage-page.vue'),
        meta: {
          title: 'Usage - Organization',
          breadcrumbs: [{ label: 'Organization' }, { label: 'Usage' }]
        }
      },
      {
        path: 'account/billing/change-plan',
        name: 'account-change-plan',
        components: {
          default: () => import('../pages/account-billing-page.vue'),
          dialog: () => import('../pages/account-change-plan-page.vue')
        },
        meta: {
          title: 'Change plan - Billing - Organization',
          breadcrumbs: [
            { label: 'Organization' },
            { label: 'Billing', href: '/app/account/billing' },
            { label: 'Change plan' }
          ]
        }
      },
      {
        path: 'account/billing/payment-method',
        name: 'account-payment-method',
        component: () => import('../pages/account-payment-method-page.vue'),
        meta: {
          title: 'Payment method - Billing - Organization',
          breadcrumbs: [
            { label: 'Organization' },
            { label: 'Billing', href: '/app/account/billing' },
            { label: 'Payment method' }
          ]
        }
      },
      {
        path: 'account/billing/costs',
        name: 'account-cost-breakdown',
        component: () => import('../pages/account-cost-breakdown-page.vue'),
        meta: {
          title: 'Cost breakdown - Billing - Organization',
          breadcrumbs: [
            { label: 'Organization' },
            { label: 'Billing', href: '/app/account/billing' },
            { label: 'Cost breakdown' }
          ]
        }
      },
      {
        path: 'account/users',
        name: 'account-users',
        component: () => import('../pages/account-users-page.vue'),
        meta: {
          title: 'Users - Organization',
          breadcrumbs: [{ label: 'Organization' }, { label: 'Users' }]
        }
      },
      {
        path: 'account/teams',
        name: 'account-teams',
        component: () => import('../pages/account-teams-page.vue'),
        meta: {
          title: 'Teams and permissions - Organization',
          breadcrumbs: [{ label: 'Organization' }, { label: 'Teams and permissions' }]
        }
      },
      {
        path: 'account/tokens',
        name: 'account-personal-tokens',
        component: () => import('../pages/account-personal-tokens-page.vue'),
        meta: {
          title: 'Personal tokens - Account',
          breadcrumbs: [{ label: 'Account' }, { label: 'Personal tokens' }]
        }
      },
      {
        path: 'account/security',
        name: 'account-mfa',
        component: () => import('../pages/account-mfa-page.vue'),
        meta: {
          title: 'Multi-factor authentication - Organization',
          breadcrumbs: [{ label: 'Organization' }, { label: 'Multi-factor authentication' }]
        }
      },
      {
        path: 'account/activity',
        name: 'account-activity',
        redirect: '/app/settings/activity'
      },
      {
        path: 'account/resources/new',
        name: 'account-workspace-create',
        redirect: (to) => {
          openWorkspaceCreate(String(to.query.organization ?? ''))
          return { name: 'account-organization', query: {} }
        }
      },
      {
        path: 'account/resources/new-group',
        name: 'account-group-create',
        redirect: (to) => {
          openGroupCreate(String(to.query.organization ?? ''))
          return { name: 'account-organization', query: {} }
        }
      },
      {
        path: 'account/organization',
        name: 'account-organization',
        component: () => import('../pages/account-organization-page.vue'),
        meta: {
          title: 'Manage resources - Organization',
          breadcrumbs: [{ label: 'Organization' }, { label: 'Manage resources' }]
        }
      },
      {
        path: ':path(.*)*',
        name: 'app-not-found',
        component: () => import('../pages/not-found-page.vue'),
        meta: { title: 'Page not found' }
      }
    ]
  },
  { path: '/tickets', redirect: '/app/support' },
  { path: '/tickets/:id', redirect: (to) => `/app/support/tickets/${String(to.params.id)}` }
]

export default routes
