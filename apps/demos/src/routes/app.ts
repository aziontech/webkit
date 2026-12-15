import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'

import { findApplication, findConnector, findCustomPage, findSolution } from '../lib/products'
import { findResource, findService } from '../lib/store'

const RESOURCES = 'Resources'
const SUPPORT = 'Support'
const ACCOUNT_SETTINGS = 'Account settings'
const FIRST_RESOURCE = '/app/resources/1020655'

const CONSOLE_SEGMENTS = [
  'applications',
  'assistant',
  'certificate-manager',
  'certificate-revocation-lists',
  'connectors',
  'create',
  'custom-pages',
  'data-stream',
  'deployments',
  'domains',
  'edge-dns',
  'edge-pulse',
  'firewall',
  'functions',
  'marketplace',
  'network-lists',
  'object-storage',
  'onboarding',
  'profile',
  'projects',
  'real-time-events',
  'real-time-metrics',
  'real-time-purge',
  'resources',
  'services',
  'settings',
  'sql-database',
  'support',
  'variables',
  'waf-rules',
  'workloads'
]

const shortPath = (segment: string): RouteRecordRaw => ({
  path: `/${segment}/:rest(.*)*`,
  redirect: (to) => ({ path: `/app${to.path}`, query: to.query, hash: to.hash })
})

const consoleShell = () => import('../pages/console-shell-page.vue')

const assistantPage = () =>
  Promise.all([
    import('../pages/ai-chat-page.vue'),
    import('../blocks/shell-console-parts-agent-history.vue')
  ]).then(([page]) => page)

const tableViewPage = () => import('../pages/table-view-page.vue')

const connectorFormPage = () => import('../pages/connector-form-page.vue')

const customPageFormPage = () => import('../pages/custom-page-form-page.vue')

const productTitle =
  (product: string, nameOf: (id: string) => string | undefined) =>
  (route: RouteLocationNormalized) => {
    const id = String(route.params.id ?? '')
    return [nameOf(id) ?? id, product].filter(Boolean).join(' - ')
  }

const createTemplatePage = () => import('../pages/create-template-page.vue')

const resourceTitle = (title: string) => (route: RouteLocationNormalized) => {
  const id = String(route.params.id ?? '')
  const name = findResource(id)?.name ?? id
  return [title, name, RESOURCES].filter(Boolean).join(' - ')
}

async function templateTitle(route: RouteLocationNormalized): Promise<string> {
  const { findRepository, findTemplate } = await import('../lib/create')
  const name =
    findRepository(route.params.repository)?.name ?? findTemplate(route.params.slug)?.title ?? ''
  return [name, 'Creation Center'].filter(Boolean).join(' - ')
}

async function projectTitle(route: RouteLocationNormalized): Promise<string> {
  const { findProject } = await import('../lib/create')
  const { findProjectDeployment } = await import('../lib/products')
  const name =
    findProject(route.params.id)?.name ??
    findResource(route.params.id)?.name ??
    findProjectDeployment(route.params.id)?.project
  return [name ?? String(route.params.id ?? ''), 'Projects'].filter(Boolean).join(' - ')
}

async function workloadTitle(route: RouteLocationNormalized): Promise<string> {
  const { findWorkload } = await import('../lib/certificates')
  const id = String(route.params.id ?? '')
  const name = findResource(id)?.name ?? findWorkload(id)?.name ?? id
  return [name, 'Workloads'].filter(Boolean).join(' - ')
}

const serviceTitle = (route: RouteLocationNormalized) => {
  const id = String(route.params.id ?? '')
  return [findService(id)?.name ?? id, 'Services'].filter(Boolean).join(' - ')
}

async function networkListTitle(route: RouteLocationNormalized): Promise<string> {
  const { findNetworkList } = await import('../lib/network-lists')
  const id = String(route.params.id ?? '')
  return [findNetworkList(id)?.name ?? id, 'Network Lists'].filter(Boolean).join(' - ')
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

async function teamTitle(route: RouteLocationNormalized): Promise<string> {
  const { findTeam } = await import('../lib/account')
  const id = String(route.params.id ?? '')
  return [findTeam(id)?.name ?? id, 'Teams', ACCOUNT_SETTINGS].filter(Boolean).join(' - ')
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
    path: '/app/settings/teams/new',
    name: 'settings-team-create',
    component: () => import('../pages/settings-team-create-page.vue'),
    meta: { shell: 'focused', title: `Create team - ${ACCOUNT_SETTINGS}` }
  },
  {
    path: '/app/settings/teams/:id',
    name: 'settings-team',
    component: () => import('../pages/settings-team-page.vue'),
    meta: {
      shell: 'focused',
      title: teamTitle,
      indexTitle: `Team details - ${ACCOUNT_SETTINGS}`,
      example: '/app/settings/teams/team-2'
    }
  },
  {
    path: '/app/resources/new',
    name: 'resource-create',
    component: () => import('../pages/single-page-create-page.vue'),
    meta: { shell: 'focused', title: `Create resource - ${RESOURCES}` }
  },
  {
    path: '/app/support/tickets/new',
    name: 'support-ticket-create',
    component: () => import('../pages/support-create-ticket-page.vue'),
    meta: { shell: 'focused', title: `Create ticket - ${SUPPORT}` }
  },
  {
    path: '/app/domains/create',
    name: 'domain-create',
    component: () => import('../pages/domain-create-page.vue'),
    meta: { shell: 'focused', title: 'Create domain - Domains' }
  },
  {
    path: '/app/create',
    name: 'create',
    component: () => import('../pages/create-hub-page.vue'),
    meta: { shell: 'focused', title: 'Creation Center' }
  },
  {
    path: '/app/create/templates/:slug',
    name: 'create-template',
    component: createTemplatePage,
    meta: {
      shell: 'focused',
      title: templateTitle,
      indexTitle: 'Start from a template - Creation Center',
      example: '/app/create/templates/nuxt-ecommerce'
    }
  },
  {
    path: '/app/create/import/:repository',
    name: 'create-import',
    component: createTemplatePage,
    meta: {
      shell: 'focused',
      title: templateTitle,
      indexTitle: 'Import a repository - Creation Center',
      example: '/app/create/import/docs-site'
    }
  },
  {
    path: '/app/real-time-purge',
    name: 'real-time-purge',
    component: () => import('../pages/real-time-purge-page.vue'),
    meta: { shell: 'focused', title: 'Create purge - Real-Time Purge' }
  },
  {
    path: '/app',
    component: consoleShell,
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('../pages/console-home-page.vue'),
        meta: { title: 'Home', home: true }
      },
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
        meta: {
          title: resourceTitle('Delete'),
          indexTitle: `Delete resource - ${RESOURCES}`,
          example: `${FIRST_RESOURCE}/delete`
        }
      },
      {
        path: 'resources/:id',
        name: 'resource',
        component: () => import('../pages/details-page.vue'),
        meta: {
          title: resourceTitle(''),
          indexTitle: `Resource details - ${RESOURCES}`,
          example: FIRST_RESOURCE
        }
      },
      {
        path: 'resources/:id/edit',
        name: 'resource-edit',
        component: () => import('../pages/edit-resource-page.vue'),
        meta: {
          title: resourceTitle('Edit'),
          indexTitle: `Edit resource - ${RESOURCES}`,
          example: `${FIRST_RESOURCE}/edit`
        }
      },
      {
        path: 'resources/:id/deploy',
        name: 'resource-deploy',
        component: () => import('../pages/async-submit-page.vue'),
        meta: {
          title: resourceTitle('Deploy'),
          indexTitle: `Deploy resource - ${RESOURCES}`,
          example: `${FIRST_RESOURCE}/deploy`
        }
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
        path: 'settings',
        name: 'settings',
        component: () => import('../pages/settings-general-page.vue'),
        meta: {
          title: `General - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'General' }]
        }
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('../pages/account-user-profile-page.vue'),
        meta: { title: 'Profile', breadcrumbs: [{ label: 'Profile' }] }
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
        meta: {
          shell: 'copilot',
          title: 'Agent',
          indexTitle: 'Agent conversation',
          example: '/app/assistant/c/h1'
        }
      },
      {
        path: 'assistant/mcp-app',
        name: 'assistant-mcp-app',
        component: () => import('../pages/ai-chat-mcp-app-page.vue'),
        meta: { shell: 'copilot', title: 'Agent', indexTitle: 'Agent with an MCP app' }
      },
      {
        path: 'workloads/storefront',
        name: 'workload',
        component: () => import('../pages/ai-chat-drawer-page.vue'),
        meta: {
          title: 'storefront - Workloads',
          breadcrumbs: [{ label: 'Workloads' }, { label: 'storefront' }]
        }
      },
      {
        path: 'settings/build-deployment',
        name: 'settings-build-deployment',
        component: () => import('../pages/settings-build-deployment-page.vue'),
        meta: {
          title: `Build and deployment - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Build and deployment' }]
        }
      },
      {
        path: 'settings/environments',
        name: 'settings-environments',
        component: () => import('../pages/settings-environments-page.vue'),
        meta: {
          title: `Environments - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Environments' }]
        }
      },
      {
        path: 'settings/users',
        name: 'settings-users',
        component: () => import('../pages/settings-users-page.vue'),
        meta: {
          title: `Users management - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Users management' }]
        }
      },
      {
        path: 'settings/teams',
        name: 'settings-teams',
        component: () => import('../pages/settings-teams-page.vue'),
        meta: {
          title: `Teams and permissions - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Teams and permissions' }]
        }
      },
      {
        path: 'settings/tokens',
        name: 'settings-tokens',
        component: () => import('../pages/settings-tokens-page.vue'),
        meta: {
          title: `Personal tokens - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Personal tokens' }]
        }
      },
      {
        path: 'settings/credentials',
        name: 'settings-credentials',
        component: () => import('../pages/settings-api-key-page.vue'),
        meta: {
          title: `Credentials - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Credentials' }]
        }
      },
      {
        path: 'settings/mfa',
        name: 'settings-mfa',
        component: () => import('../pages/settings-mfa-page.vue'),
        meta: {
          title: `Multi-factor auth - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Multi-factor auth' }]
        }
      },
      {
        path: 'settings/sessions',
        name: 'settings-sessions',
        component: () => import('../pages/settings-sessions-page.vue'),
        meta: {
          title: `Sign-in history - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Sign-in history' }]
        }
      },
      {
        path: 'settings/activity',
        name: 'settings-activity',
        component: () => import('../pages/settings-activity-page.vue'),
        meta: {
          title: `Activity history - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Activity history' }]
        }
      },
      {
        path: 'settings/billing',
        name: 'settings-billing',
        component: () => import('../pages/settings-billing-page.vue'),
        meta: {
          title: `Billing and plan - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Billing and plan' }]
        }
      },
      {
        path: 'settings/usage',
        name: 'settings-usage',
        component: () => import('../pages/settings-usage-page.vue'),
        meta: {
          title: `Usage - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Usage' }]
        }
      },
      { path: 'settings/api-keys', redirect: '/app/settings/credentials' },
      { path: 'settings/invoices', redirect: '/app/settings/billing' },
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
        meta: {
          title: ticketTitle,
          indexTitle: `Ticket details - ${SUPPORT}`,
          example: '/app/support/tickets/4812'
        }
      },
      {
        path: 'support/customers/:id',
        name: 'support-customer',
        component: () => import('../pages/support-customer-page.vue'),
        meta: {
          title: customerTitle,
          indexTitle: `Customer details - ${SUPPORT}`,
          example: '/app/support/customers/cus_1042'
        }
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
        path: 'firewall',
        name: 'firewall',
        component: () => import('../pages/firewall-page.vue'),
        meta: { title: 'Firewall', breadcrumbs: [{ label: 'Secure' }, { label: 'Firewall' }] }
      },
      {
        path: 'edge-dns',
        name: 'edge-dns',
        component: () => import('../pages/edge-dns-page.vue'),
        meta: { title: 'Edge DNS', breadcrumbs: [{ label: 'Secure' }, { label: 'Edge DNS' }] }
      },
      {
        path: 'waf-rules',
        name: 'waf-rules',
        component: () => import('../pages/waf-rules-page.vue'),
        meta: { title: 'WAF Rules', breadcrumbs: [{ label: 'Secure' }, { label: 'WAF Rules' }] }
      },
      {
        path: 'certificate-manager',
        name: 'certificate-manager',
        component: () => import('../pages/certificate-manager-page.vue'),
        meta: {
          title: 'Certificate Manager',
          breadcrumbs: [{ label: 'Secure' }, { label: 'Certificate Manager' }]
        }
      },
      {
        path: 'certificate-revocation-lists/:id',
        name: 'certificate-revocation-list',
        component: () => import('../pages/certificate-revocation-list-page.vue'),
        meta: {
          title: async (route: RouteLocationNormalized) => {
            const { findRevocationList } = await import('../lib/certificates')
            const id = String(route.params.id ?? '')
            return [findRevocationList(id)?.name ?? id, 'Certificate Manager'].join(' - ')
          },
          indexTitle: 'Revocation list details - Certificate Manager',
          example: '/app/certificate-revocation-lists/7120351',
          activeKey: 'certificate-manager'
        }
      },
      {
        path: 'object-storage',
        name: 'object-storage',
        component: () => import('../pages/object-storage-page.vue'),
        meta: {
          title: 'Object Storage',
          breadcrumbs: [{ label: 'Store' }, { label: 'Object Storage' }]
        }
      },
      {
        path: 'object-storage/:bucket',
        name: 'object-storage-bucket',
        component: () => import('../pages/object-storage-bucket-page.vue'),
        meta: {
          title: (route: RouteLocationNormalized) =>
            [String(route.params.bucket ?? ''), 'Object Storage'].filter(Boolean).join(' - '),
          indexTitle: 'Bucket details - Object Storage',
          example: '/app/object-storage/web-app-assets'
        }
      },
      {
        path: 'sql-database',
        name: 'sql-database',
        component: () => import('../pages/sql-database-page.vue'),
        meta: {
          title: 'SQL Database',
          breadcrumbs: [{ label: 'Store' }, { label: 'SQL Database' }]
        }
      },
      {
        path: 'data-stream',
        name: 'data-stream',
        component: () => import('../pages/data-stream-page.vue'),
        meta: {
          title: 'Data Stream',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Data Stream' }]
        }
      },
      {
        path: 'edge-pulse',
        name: 'edge-pulse',
        component: () => import('../pages/edge-pulse-page.vue'),
        meta: { title: 'Edge Pulse', breadcrumbs: [{ label: 'Observe' }, { label: 'Edge Pulse' }] }
      },
      {
        path: 'real-time-metrics',
        name: 'real-time-metrics',
        component: () => import('../pages/real-time-metrics-page.vue'),
        meta: {
          title: 'Real-Time Metrics',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Real-Time Metrics' }]
        }
      },
      {
        path: 'real-time-events',
        name: 'real-time-events',
        component: () => import('../pages/real-time-events-page.vue'),
        meta: {
          title: 'Real-Time Events',
          breadcrumbs: [{ label: 'Observe' }, { label: 'Real-Time Events' }]
        }
      },
      { path: 'projects', redirect: '/app/resources' },
      {
        path: 'projects/:id',
        name: 'project',
        component: () => import('../pages/project-page.vue'),
        meta: {
          title: projectTitle,
          indexTitle: 'Project details - Projects',
          example: '/app/projects/4410203040'
        }
      },
      {
        path: 'workloads',
        name: 'workloads',
        component: () => import('../pages/workloads-page.vue'),
        meta: { title: 'Workloads', breadcrumbs: [{ label: 'Workloads' }] }
      },
      {
        path: 'workloads/:id',
        name: 'workload-detail',
        component: () => import('../pages/details-page.vue'),
        meta: {
          title: workloadTitle,
          indexTitle: 'Workload details - Workloads',
          example: '/app/workloads/1020655'
        }
      },
      {
        path: 'domains',
        name: 'domains',
        component: () => import('../pages/domains-page.vue'),
        meta: { title: 'Domains', breadcrumbs: [{ label: 'Domains' }] }
      },
      {
        path: 'deployments',
        name: 'deployments',
        component: () => import('../pages/deployments-page.vue'),
        meta: { title: 'Deployments', breadcrumbs: [{ label: 'Deployments' }] }
      },
      {
        path: 'deployments/:id',
        name: 'deployment',
        component: () => import('../pages/deployment-page.vue'),
        meta: {
          title: (route) => `${String(route.params.id ?? '')} - Deployments`,
          indexTitle: 'Deployment details - Deployments',
          breadcrumbs: [
            { label: 'Deployments', href: '/app/deployments' },
            { label: 'Deployment' }
          ],
          example: '/app/deployments/1048207'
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
        path: 'applications/:id',
        name: 'application',
        component: () => import('../pages/application-page.vue'),
        meta: {
          title: productTitle('Applications', (id) => findApplication(id)?.name),
          indexTitle: 'Application details - Applications',
          breadcrumbs: [
            { label: 'Build' },
            { label: 'Applications', href: '/app/applications' },
            { label: 'Application' }
          ],
          example: '/app/applications/app-01'
        }
      },
      {
        path: 'functions',
        name: 'functions',
        component: () => import('../pages/functions-page.vue'),
        meta: { title: 'Functions', breadcrumbs: [{ label: 'Build' }, { label: 'Functions' }] }
      },
      {
        path: 'variables',
        name: 'variables',
        component: () => import('../pages/variables-page.vue'),
        meta: { title: 'Variables', breadcrumbs: [{ label: 'Build' }, { label: 'Variables' }] }
      },
      {
        path: 'connectors',
        name: 'connectors',
        component: () => import('../pages/connectors-page.vue'),
        meta: { title: 'Connectors', breadcrumbs: [{ label: 'Build' }, { label: 'Connectors' }] }
      },
      {
        path: 'connectors/new',
        name: 'connector-create',
        component: connectorFormPage,
        meta: {
          title: 'Create connector - Connectors',
          breadcrumbs: [
            { label: 'Build' },
            { label: 'Connectors', href: '/app/connectors' },
            { label: 'Create connector' }
          ]
        }
      },
      {
        path: 'connectors/:id',
        name: 'connector',
        component: connectorFormPage,
        meta: {
          title: productTitle('Connectors', (id) => findConnector(id)?.name),
          indexTitle: 'Connector details - Connectors',
          breadcrumbs: [
            { label: 'Build' },
            { label: 'Connectors', href: '/app/connectors' },
            { label: 'Settings' }
          ],
          example: '/app/connectors/1742108'
        }
      },
      {
        path: 'custom-pages',
        name: 'custom-pages',
        component: () => import('../pages/custom-pages-page.vue'),
        meta: {
          title: 'Custom Pages',
          breadcrumbs: [{ label: 'Build' }, { label: 'Custom Pages' }]
        }
      },
      {
        path: 'custom-pages/new',
        name: 'custom-page-create',
        component: customPageFormPage,
        meta: {
          title: 'Create custom page - Custom Pages',
          breadcrumbs: [
            { label: 'Build' },
            { label: 'Custom Pages', href: '/app/custom-pages' },
            { label: 'Create custom page' }
          ]
        }
      },
      {
        path: 'custom-pages/:id',
        name: 'custom-page',
        component: customPageFormPage,
        meta: {
          title: productTitle('Custom Pages', (id) => findCustomPage(id)?.name),
          indexTitle: 'Custom page details - Custom Pages',
          breadcrumbs: [
            { label: 'Build' },
            { label: 'Custom Pages', href: '/app/custom-pages' },
            { label: 'Settings' }
          ],
          example: '/app/custom-pages/30418'
        }
      },
      {
        path: 'marketplace',
        name: 'marketplace',
        component: () => import('../pages/marketplace-page.vue'),
        meta: { title: 'Marketplace', breadcrumbs: [{ label: 'Marketplace' }] }
      },
      {
        path: 'marketplace/:id',
        name: 'marketplace-solution',
        component: () => import('../pages/marketplace-solution-page.vue'),
        meta: {
          title: productTitle('Marketplace', (id) => findSolution(id)?.name),
          indexTitle: 'Solution details - Marketplace',
          breadcrumbs: [
            { label: 'Marketplace', href: '/app/marketplace' },
            { label: 'Integration' }
          ],
          example: '/app/marketplace/waiting-room'
        }
      },
      {
        path: 'marketplace/:id/configure',
        name: 'marketplace-configure',
        component: () => import('../pages/marketplace-configure-page.vue'),
        meta: {
          title: productTitle('Marketplace', (id) => {
            const name = findSolution(id)?.name
            return name ? `Configure ${name}` : undefined
          }),
          indexTitle: 'Configure a solution - Marketplace',
          breadcrumbs: [{ label: 'Marketplace', href: '/app/marketplace' }, { label: 'Configure' }],
          example: '/app/marketplace/waiting-room/configure'
        }
      },
      {
        path: 'network-lists/:id',
        name: 'network-list',
        component: () => import('../pages/network-list-detail-page.vue'),
        meta: {
          title: networkListTitle,
          indexTitle: 'Network list details - Network Lists',
          example: '/app/network-lists/7412'
        }
      },
      { path: 'services', redirect: '/app/services/1020655' },
      {
        path: 'services/:id',
        name: 'service',
        component: () => import('../pages/service-detail-page.vue'),
        meta: {
          title: serviceTitle,
          indexTitle: 'Service details - Services',
          example: '/app/services/1020655'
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
  { path: '/home', redirect: '/app' },
  ...CONSOLE_SEGMENTS.map(shortPath),
  { path: '/tickets', redirect: '/app/support' },
  { path: '/activity', redirect: '/app/settings/activity' },
  {
    path: '/customers/:id',
    redirect: (to) => `/app/support/customers/${String(to.params.id)}`
  },
  { path: '/tickets/:id', redirect: (to) => `/app/support/tickets/${String(to.params.id)}` }
]

export default routes
