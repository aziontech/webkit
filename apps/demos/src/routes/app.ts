import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'

import { USER_PROFILE_TABS } from '../blocks/account-user-profile.user-profile-model'
import { copilotChats } from '../lib/copilot-chats'
import { hubTemplate } from '../lib/create'
import { findDomain } from '../lib/domains'
import { findApplication, findConnector, findCustomPage, findSolution } from '../lib/products'
import { ensureResource, findResource } from '../lib/store'
import { tabQueryRedirect } from '../lib/tab-routes'
import { openGroupCreate, openWorkspaceCreate, pendingDeletionOpen } from '../lib/workspaces'

const RESOURCES = 'Resources'
const RESOURCE_TABS = ['overview', 'versions', 'build', 'deployments'] as const
const APPLICATION_TABS = ['overview', 'versions', 'build', 'deployments', 'settings'] as const
const SERVICE_TABS = ['overview', 'deployments', 'settings'] as const
const CUSTOMER_TABS = ['tickets', 'activity', 'notes'] as const
const SUPPORT = 'Support'
const ACCOUNT_SETTINGS = 'Account settings'
const FIRST_RESOURCE = '/console/resources/1020655'

const CONSOLE_SEGMENTS = [
  'access-lists',
  'account',
  'alerts',
  'applications',
  'assistant',
  'certificate-manager',
  'certificate-revocation-lists',
  'chat',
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
  'metrics',
  'modules',
  'network-lists',
  'observe',
  'object-storage',
  'onboarding',
  'profile',
  'projects',
  'real-time-events',
  'real-time-metrics',
  'real-time-purge',
  'resources',
  'secure',
  'security',
  'services',
  'settings',
  'sql-database',
  'states',
  'support',
  'variables',
  'waf-rules',
  'workloads'
]

const shortPath = (segment: string): RouteRecordRaw => ({
  path: `/${segment}/:rest(.*)*`,
  redirect: (to) => ({ path: `/console${to.path}`, query: to.query, hash: to.hash })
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

const applicationTitle = (title: string) => (route: RouteLocationNormalized) => {
  const id = String(route.params.id ?? '')
  return [title, findApplication(id)?.name ?? id, 'Applications'].filter(Boolean).join(' - ')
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
  const { findProjectRecord } = await import('../lib/resource-tabs')
  const name = findProjectRecord(route.params.id)?.name
  return [name ?? String(route.params.id ?? ''), 'Projects'].filter(Boolean).join(' - ')
}

async function workloadTitle(route: RouteLocationNormalized): Promise<string> {
  const { findWorkload } = await import('../lib/certificates')
  const id = String(route.params.id ?? '')
  const name = findResource(id)?.name ?? findWorkload(id)?.name ?? id
  return [name, 'Workloads'].filter(Boolean).join(' - ')
}

async function serviceTitle(route: RouteLocationNormalized): Promise<string> {
  const { findService } = await import('../lib/services')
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

const functionTitle = (title: string) => (route: RouteLocationNormalized) =>
  [title, String(route.params.name ?? ''), 'Functions'].filter(Boolean).join(' - ')

const functionCrumbs = (label: string) => (route: RouteLocationNormalized) => {
  const name = String(route.params.name ?? '')
  return [
    { label: 'Build' },
    { label: 'Functions', href: '/console/functions' },
    { label: name, href: `/console/functions/${name}` },
    { label }
  ]
}

const workloadCrumbs = (label: string) => (route: RouteLocationNormalized) => {
  const id = String(route.params.id ?? '')
  return [
    { label: 'Workloads', href: '/console/workloads' },
    { label: findResource(id)?.name ?? id, href: `/console/workloads/${id}` },
    { label }
  ]
}

const domainTitle = (route: RouteLocationNormalized) =>
  [findDomain(String(route.params.id ?? ''))?.domain, 'Domains'].filter(Boolean).join(' - ')

const domainCrumbs = (route: RouteLocationNormalized) => [
  { label: 'Build' },
  { label: 'Domains', href: '/console/domains' },
  { label: findDomain(String(route.params.id ?? ''))?.domain ?? 'Not found' }
]

const routes: RouteRecordRaw[] = [
  {
    path: '/console/onboarding',
    name: 'onboarding',
    component: () => import('../pages/onboarding-form-page.vue'),
    meta: { shell: 'focused', title: 'Welcome' }
  },
  {
    path: '/console/onboarding/plan',
    name: 'onboarding-plan',
    component: () => import('../pages/onboarding-form-page.vue'),
    meta: { shell: 'focused', title: 'Choose a plan' }
  },
  {
    path: '/console/onboarding/profile',
    name: 'onboarding-profile',
    component: () => import('../pages/onboarding-form-page.vue'),
    meta: { shell: 'focused', title: 'Your profile' }
  },
  {
    path: '/console/settings/teams/new',
    name: 'settings-team-create',
    component: () => import('../pages/settings-team-create-page.vue'),
    meta: { shell: 'focused', title: `Create team - ${ACCOUNT_SETTINGS}` }
  },
  {
    path: '/console/settings/teams/:id',
    name: 'settings-team',
    component: () => import('../pages/settings-team-page.vue'),
    meta: {
      shell: 'focused',
      title: teamTitle,
      indexTitle: `Team details - ${ACCOUNT_SETTINGS}`,
      example: '/console/settings/teams/team-2'
    }
  },
  { path: '/console/resources/create', redirect: '/console/resources/new' },
  {
    path: '/console/resources/new',
    name: 'resource-create',
    component: () => import('../pages/single-page-create-page.vue'),
    meta: { shell: 'focused', title: `Create resource - ${RESOURCES}` }
  },
  {
    path: '/console/support/tickets/new',
    name: 'support-ticket-create',
    component: () => import('../pages/support-create-ticket-page.vue'),
    meta: { shell: 'focused', title: `Create ticket - ${SUPPORT}` }
  },
  {
    path: '/console/domains/create',
    name: 'domain-create',
    component: () => import('../pages/domain-create-page.vue'),
    meta: { shell: 'focused', title: 'Create domain - Domains' }
  },
  {
    path: '/console/create',
    name: 'create',
    component: () => import('../pages/create-hub-page.vue'),
    meta: { shell: 'focused', title: 'Creation Center' }
  },
  {
    path: '/console/create/templates/:slug',
    name: 'create-template',
    component: createTemplatePage,
    meta: {
      shell: 'focused',
      title: templateTitle,
      indexTitle: 'Start from a template - Creation Center',
      example: '/console/create/templates/nuxt-ecommerce'
    }
  },
  {
    path: '/console/create/import/:repository',
    name: 'create-import',
    component: createTemplatePage,
    meta: {
      shell: 'focused',
      title: templateTitle,
      indexTitle: 'Import a repository - Creation Center',
      example: '/console/create/import/docs-site'
    }
  },
  {
    path: '/console/real-time-purge',
    name: 'real-time-purge',
    component: () => import('../pages/real-time-purge-page.vue'),
    meta: { shell: 'focused', title: 'Create purge - Real-Time Purge' }
  },
  {
    path: '/console/create/success',
    name: 'create-success',
    component: () => import('../pages/create-success-page.vue'),
    meta: { shell: 'focused', title: 'Deployed - Creation Center' }
  },
  {
    path: '/console/network-lists/new',
    name: 'network-list-create',
    component: () => import('../pages/access-list-create-page.vue'),
    meta: { shell: 'focused', title: 'Create access list - Network Lists' }
  },
  {
    path: '/console/states/edge-error',
    name: 'state-edge-error',
    component: () => import('../pages/edge-error-state-page.vue'),
    meta: { shell: 'focused', title: 'Edge error - States' }
  },
  {
    path: '/console/chat',
    name: 'chat',
    component: () => import('../pages/ai-chat-app-page.vue'),
    meta: { shell: 'focused', title: 'Chat' }
  },
  {
    path: '/console/chat/c/:chatId',
    name: 'chat-thread',
    component: () => import('../pages/ai-chat-app-page.vue'),
    meta: {
      shell: 'focused',
      title: (route) => {
        const chat = copilotChats.value.find(
          (item) => item.id === String(route.params.chatId ?? '')
        )
        return `${chat?.title ?? 'Conversation'} - Chat`
      },
      indexTitle: 'Conversation - Chat',
      example: '/console/chat/c/h1'
    }
  },
  {
    path: '/console',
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
        component: () => import('../pages/details-page.vue'),
        beforeEnter: tabQueryRedirect(RESOURCE_TABS, ['settings']),
        children: [
          {
            path: '',
            name: 'resource',
            component: () => import('../pages/details-page.vue'),
            meta: {
              tab: 'overview',
              title: resourceTitle(''),
              indexTitle: `Resource details - ${RESOURCES}`,
              example: FIRST_RESOURCE
            }
          },
          {
            path: 'versions',
            name: 'resource-versions',
            component: () => import('../pages/details-page.vue'),
            meta: {
              tab: 'versions',
              title: resourceTitle('Versions'),
              indexTitle: `Resource versions - ${RESOURCES}`,
              example: `${FIRST_RESOURCE}/versions`
            }
          },
          {
            path: 'build',
            name: 'resource-build',
            component: () => import('../pages/details-page.vue'),
            meta: {
              tab: 'build',
              title: resourceTitle('Build'),
              indexTitle: `Resource build - ${RESOURCES}`,
              example: `${FIRST_RESOURCE}/build`
            }
          },
          {
            path: 'deployments',
            name: 'resource-deployments',
            component: () => import('../pages/details-page.vue'),
            meta: {
              tab: 'deployments',
              title: resourceTitle('Deployments'),
              indexTitle: `Resource deployments - ${RESOURCES}`,
              example: `${FIRST_RESOURCE}/deployments`
            }
          }
        ]
      },
      {
        path: 'resources/:id/settings',
        name: 'resource-edit',
        component: () => import('../pages/edit-resource-page.vue'),
        meta: {
          title: resourceTitle('Settings'),
          indexTitle: `Resource settings - ${RESOURCES}`,
          example: `${FIRST_RESOURCE}/settings`
        }
      },
      {
        path: 'resources/:id/edit',
        redirect: (to) => ({ path: `/console/resources/${String(to.params.id)}/settings` })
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
        component: () => import('../pages/account-user-profile-page.vue'),
        meta: { keepsDraft: true },
        beforeEnter: tabQueryRedirect(USER_PROFILE_TABS),
        children: [
          {
            path: '',
            name: 'profile',
            component: () => import('../pages/account-user-profile-page.vue'),
            meta: {
              tab: 'overview',
              title: 'Profile',
              indexTitle: 'Profile',
              breadcrumbs: [{ label: 'Profile' }],
              example: '/console/profile'
            }
          },
          {
            path: 'profile',
            name: 'profile-profile',
            component: () => import('../pages/account-user-profile-page.vue'),
            meta: {
              tab: 'profile',
              title: 'Profile - Profile',
              indexTitle: 'Profile and bio',
              breadcrumbs: [{ label: 'Profile' }],
              example: '/console/profile/profile'
            }
          },
          {
            path: 'security',
            name: 'profile-security',
            component: () => import('../pages/account-user-profile-page.vue'),
            meta: {
              tab: 'security',
              title: 'Security - Profile',
              indexTitle: 'Profile security',
              breadcrumbs: [{ label: 'Profile' }],
              example: '/console/profile/security'
            }
          },
          {
            path: 'notifications',
            name: 'profile-notifications',
            component: () => import('../pages/account-user-profile-page.vue'),
            meta: {
              tab: 'notifications',
              title: 'Notifications - Profile',
              indexTitle: 'Profile notifications',
              breadcrumbs: [{ label: 'Profile' }],
              example: '/console/profile/notifications'
            }
          },
          {
            path: 'preferences',
            name: 'profile-preferences',
            component: () => import('../pages/account-user-profile-page.vue'),
            meta: {
              tab: 'preferences',
              title: 'Preferences - Profile',
              indexTitle: 'Profile preferences',
              breadcrumbs: [{ label: 'Profile' }],
              example: '/console/profile/preferences'
            }
          }
        ]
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
          example: '/console/assistant/c/h1'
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
          title: `Personal Tokens - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Personal Tokens' }]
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
        path: 'settings/sso',
        name: 'settings-sso',
        component: () => import('../pages/settings-sso-page.vue'),
        meta: {
          title: `Single sign-on - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: ACCOUNT_SETTINGS }, { label: 'Single sign-on' }]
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
      { path: 'settings/api-keys', redirect: '/console/settings/credentials' },
      { path: 'settings/invoices', redirect: '/console/settings/billing' },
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
          example: '/console/support/tickets/4812'
        }
      },
      {
        path: 'support/customers/:id',
        component: () => import('../pages/support-customer-page.vue'),
        beforeEnter: tabQueryRedirect(CUSTOMER_TABS),
        children: [
          {
            path: '',
            name: 'support-customer',
            component: () => import('../pages/support-customer-page.vue'),
            meta: {
              tab: 'tickets',
              title: customerTitle,
              indexTitle: `Customer details - ${SUPPORT}`,
              example: '/console/support/customers/cus_1042'
            }
          },
          {
            path: 'activity',
            name: 'support-customer-activity',
            component: () => import('../pages/support-customer-page.vue'),
            meta: {
              tab: 'activity',
              title: customerTitle,
              indexTitle: `Customer activity - ${SUPPORT}`,
              example: '/console/support/customers/cus_1042/activity'
            }
          },
          {
            path: 'notes',
            name: 'support-customer-notes',
            component: () => import('../pages/support-customer-page.vue'),
            meta: {
              tab: 'notes',
              title: customerTitle,
              indexTitle: `Customer notes - ${SUPPORT}`,
              example: '/console/support/customers/cus_1042/notes'
            }
          }
        ]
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
          example: '/console/certificate-revocation-lists/7120351',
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
          example: '/console/object-storage/web-app-assets'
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
      { path: 'projects', redirect: '/console/resources' },
      {
        path: 'projects/:id/settings',
        name: 'project-settings',
        component: () => import('../pages/edit-resource-page.vue'),
        meta: {
          title: projectTitle,
          indexTitle: 'Project settings - Projects',
          example: '/console/projects/4410203040/settings'
        }
      },
      {
        path: 'projects/:id',
        component: () => import('../pages/project-page.vue'),
        beforeEnter: tabQueryRedirect(RESOURCE_TABS),
        children: [
          {
            path: '',
            name: 'project',
            component: () => import('../pages/project-page.vue'),
            meta: {
              tab: 'overview',
              title: projectTitle,
              indexTitle: 'Project details - Projects',
              example: '/console/projects/4410203040'
            }
          },
          {
            path: 'versions',
            name: 'project-versions',
            component: () => import('../pages/project-page.vue'),
            meta: {
              tab: 'versions',
              title: projectTitle,
              indexTitle: 'Project versions - Projects',
              example: '/console/projects/4410203040/versions'
            }
          },
          {
            path: 'build',
            name: 'project-build',
            component: () => import('../pages/project-page.vue'),
            meta: {
              tab: 'build',
              title: projectTitle,
              indexTitle: 'Project build - Projects',
              example: '/console/projects/4410203040/build'
            }
          },
          {
            path: 'deployments',
            name: 'project-deployments',
            component: () => import('../pages/project-page.vue'),
            meta: {
              tab: 'deployments',
              title: projectTitle,
              indexTitle: 'Project deployments - Projects',
              example: '/console/projects/4410203040/deployments'
            }
          }
        ]
      },
      {
        path: 'workloads',
        name: 'workloads',
        component: () => import('../pages/workloads-page.vue'),
        meta: { title: 'Workloads', breadcrumbs: [{ label: 'Workloads' }] }
      },
      {
        path: 'workloads/:id/settings',
        component: () => import('../pages/details-page.vue'),
        meta: { title: workloadTitle, indexTitle: 'Workload settings - Workloads' },
        beforeEnter: async (to) => {
          const { findWorkload } = await import('../lib/certificates')
          const id = String(to.params.id ?? '')
          const found = findResource(id) ?? findWorkload(id)
          if (!found) return `/console/workloads/${id}`
          return `/console/resources/${ensureResource(found).id}/settings`
        }
      },
      {
        path: 'workloads/:id',
        component: () => import('../pages/details-page.vue'),
        beforeEnter: tabQueryRedirect(RESOURCE_TABS, ['settings']),
        children: [
          {
            path: '',
            name: 'workload-detail',
            component: () => import('../pages/details-page.vue'),
            meta: {
              tab: 'overview',
              title: workloadTitle,
              indexTitle: 'Workload details - Workloads',
              example: '/console/workloads/1020655'
            }
          },
          {
            path: 'versions',
            name: 'workload-detail-versions',
            component: () => import('../pages/details-page.vue'),
            meta: {
              tab: 'versions',
              title: workloadTitle,
              indexTitle: 'Workload versions - Workloads',
              example: '/console/workloads/1020655/versions'
            }
          },
          {
            path: 'build',
            name: 'workload-detail-build',
            component: () => import('../pages/details-page.vue'),
            meta: {
              tab: 'build',
              title: workloadTitle,
              indexTitle: 'Workload build - Workloads',
              example: '/console/workloads/1020655/build'
            }
          },
          {
            path: 'deployments',
            name: 'workload-detail-deployments',
            component: () => import('../pages/details-page.vue'),
            meta: {
              tab: 'deployments',
              title: workloadTitle,
              indexTitle: 'Workload deployments - Workloads',
              example: '/console/workloads/1020655/deployments'
            }
          }
        ]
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
            { label: 'Deployments', href: '/console/deployments' },
            { label: 'Deployment' }
          ],
          example: '/console/deployments/1048207'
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
        component: () => import('../pages/application-page.vue'),
        beforeEnter: tabQueryRedirect(APPLICATION_TABS),
        children: [
          {
            path: '',
            name: 'application',
            component: () => import('../pages/application-page.vue'),
            meta: {
              tab: 'overview',
              title: applicationTitle(''),
              indexTitle: 'Application details - Applications',
              example: '/console/applications/app-01'
            }
          },
          {
            path: 'versions',
            name: 'application-versions',
            component: () => import('../pages/application-page.vue'),
            meta: {
              tab: 'versions',
              title: applicationTitle('Versions'),
              indexTitle: 'Application versions - Applications',
              example: '/console/applications/app-01/versions'
            }
          },
          {
            path: 'build',
            name: 'application-build',
            component: () => import('../pages/application-page.vue'),
            meta: {
              tab: 'build',
              title: applicationTitle('Build'),
              indexTitle: 'Application build - Applications',
              example: '/console/applications/app-01/build'
            }
          },
          {
            path: 'deployments',
            name: 'application-deployments',
            component: () => import('../pages/application-page.vue'),
            meta: {
              tab: 'deployments',
              title: applicationTitle('Deployments'),
              indexTitle: 'Application deployments - Applications',
              example: '/console/applications/app-01/deployments'
            }
          },
          {
            path: 'settings',
            name: 'application-settings',
            component: () => import('../pages/application-page.vue'),
            meta: {
              tab: 'settings',
              title: applicationTitle('Settings'),
              indexTitle: 'Application settings - Applications',
              example: '/console/applications/app-01/settings'
            }
          }
        ]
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
            { label: 'Connectors', href: '/console/connectors' },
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
            { label: 'Connectors', href: '/console/connectors' },
            { label: 'Settings' }
          ],
          example: '/console/connectors/1742108'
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
            { label: 'Custom Pages', href: '/console/custom-pages' },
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
            { label: 'Custom Pages', href: '/console/custom-pages' },
            { label: 'Settings' }
          ],
          example: '/console/custom-pages/30418'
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
            { label: 'Marketplace', href: '/console/marketplace' },
            { label: 'Integration' }
          ],
          example: '/console/marketplace/waiting-room'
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
          breadcrumbs: [
            { label: 'Marketplace', href: '/console/marketplace' },
            { label: 'Configure' }
          ],
          example: '/console/marketplace/waiting-room/configure'
        }
      },
      {
        path: 'network-lists/:id',
        name: 'network-list',
        component: () => import('../pages/network-list-detail-page.vue'),
        meta: {
          title: networkListTitle,
          indexTitle: 'Network list details - Network Lists',
          example: '/console/network-lists/7412'
        }
      },
      { path: 'services', redirect: '/console/services/1020655' },
      {
        path: 'services/:id',
        component: () => import('../pages/service-detail-page.vue'),
        beforeEnter: tabQueryRedirect(SERVICE_TABS),
        children: [
          {
            path: '',
            name: 'service',
            component: () => import('../pages/service-detail-page.vue'),
            meta: {
              tab: 'overview',
              title: serviceTitle,
              indexTitle: 'Service details - Services',
              example: '/console/services/1020655'
            }
          },
          {
            path: 'deployments',
            name: 'service-deployments',
            component: () => import('../pages/service-detail-page.vue'),
            meta: {
              tab: 'deployments',
              title: serviceTitle,
              indexTitle: 'Service deployments - Services',
              example: '/console/services/1020655/deployments'
            }
          },
          {
            path: 'settings',
            name: 'service-settings',
            component: () => import('../pages/service-detail-page.vue'),
            meta: {
              tab: 'settings',
              title: serviceTitle,
              indexTitle: 'Service settings - Services',
              example: '/console/services/1020655/settings'
            }
          }
        ]
      },
      {
        path: 'services/:id/:tab',
        redirect: (to) => ({ path: `/console/services/${String(to.params.id)}`, query: to.query })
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
            { label: 'Rules', href: '/console/secure/rules' },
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
            { label: 'Rules', href: '/console/secure/rules' },
            { label: 'Edit rule' }
          ],
          example: '/console/secure/rules/re-www/edit'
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
        path: 'assistant/approvals',
        name: 'assistant-approvals',
        component: () => import('../pages/assistant-approvals-page.vue'),
        meta: {
          shell: 'copilot',
          title: 'Approvals - Agent',
          breadcrumbs: [{ label: 'Agent' }, { label: 'Approvals' }]
        }
      },
      {
        path: 'create/deploying',
        name: 'create-deploying',
        component: () => import('../pages/create-deploying-page.vue'),
        meta: {
          title: 'Deploying - Creation Center',
          breadcrumbs: [
            { label: 'Creation Center', href: '/console/create' },
            { label: 'Deploying' }
          ]
        }
      },
      {
        path: 'create/import',
        name: 'create-import-picker',
        component: () => import('../pages/create-import-page.vue'),
        meta: {
          title: 'Import a project - Creation Center',
          breadcrumbs: [
            { label: 'Creation Center', href: '/console/create' },
            { label: 'Import a project' }
          ]
        }
      },
      {
        path: 'marketplace/templates',
        name: 'marketplace-templates',
        component: () => import('../pages/create-templates-page.vue'),
        meta: {
          title: 'Templates - Marketplace',
          breadcrumbs: [
            { label: 'Marketplace', href: '/console/marketplace' },
            { label: 'Templates' }
          ]
        }
      },
      {
        path: 'sql-database/schema',
        name: 'sql-database-schema',
        component: () => import('../pages/sql-schema-page.vue'),
        meta: {
          title: 'Schema - SQL Database',
          breadcrumbs: [
            { label: 'Store' },
            { label: 'SQL Database', href: '/console/sql-database' },
            { label: 'Schema' }
          ]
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
          breadcrumbs: [{ label: 'Workloads', href: '/console/workloads' }, { label: 'Add domain' }]
        }
      },
      {
        path: 'workloads/:id/deploy',
        name: 'workload-deploy',
        components: {
          default: () => import('../pages/details-page.vue'),
          dialog: () => import('../pages/workload-deploy-page.vue')
        },
        meta: {
          title: workloadTitle,
          breadcrumbs: workloadCrumbs('Deploy'),
          indexTitle: 'Deploy a workload - Workloads',
          example: '/console/workloads/1020655/deploy'
        }
      },
      {
        path: 'workloads/:id/checklist',
        name: 'workload-checklist',
        component: () => import('../pages/workload-checklist-page.vue'),
        meta: {
          title: workloadTitle,
          breadcrumbs: workloadCrumbs('Production checklist'),
          indexTitle: 'Production checklist - Workloads',
          example: '/console/workloads/1020655/checklist'
        }
      },
      {
        path: 'domains/:id',
        name: 'domain',
        component: () => import('../pages/domain-page.vue'),
        meta: {
          title: domainTitle,
          breadcrumbs: domainCrumbs,
          indexTitle: 'Domain details - Domains',
          example: '/console/domains/shop'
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
            meta: {
              title: functionTitle(''),
              indexTitle: 'Function details - Functions',
              example: '/console/functions/image-resizer'
            }
          },
          {
            path: 'code',
            name: 'function-code',
            component: () => import('../pages/function-editor-page.vue'),
            meta: {
              title: functionTitle('Code'),
              indexTitle: 'Function code - Functions',
              example: '/console/functions/image-resizer/code'
            }
          },
          {
            path: 'settings',
            name: 'function-settings',
            component: () => import('../pages/function-editor-page.vue'),
            meta: {
              title: functionTitle('Settings'),
              indexTitle: 'Function settings - Functions',
              example: '/console/functions/image-resizer/settings'
            }
          }
        ]
      },
      {
        path: 'functions/:name/invocations',
        name: 'function-invocations',
        component: () => import('../pages/function-invocations-page.vue'),
        meta: {
          title: functionTitle('Invocations'),
          breadcrumbs: functionCrumbs('Invocations'),
          indexTitle: 'Invocations - Functions',
          example: '/console/functions/image-resizer/invocations'
        }
      },
      {
        path: 'functions/:name/source',
        name: 'function-source',
        component: () => import('../pages/function-source-page.vue'),
        meta: {
          title: functionTitle('Source'),
          breadcrumbs: functionCrumbs('Source'),
          indexTitle: 'Source - Functions',
          example: '/console/functions/image-resizer/source'
        }
      },
      {
        path: 'functions/:name/get-started',
        name: 'function-get-started',
        component: () => import('../pages/function-get-started-page.vue'),
        meta: {
          title: functionTitle('Get started'),
          breadcrumbs: functionCrumbs('Get started'),
          indexTitle: 'Get started - Functions',
          example: '/console/functions/image-resizer/get-started'
        }
      },
      {
        path: 'settings/billing/costs',
        name: 'settings-cost-breakdown',
        component: () => import('../pages/account-cost-breakdown-page.vue'),
        meta: {
          title: `Cost breakdown - Billing - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [
            { label: 'Account settings' },
            { label: 'Billing', href: '/console/settings/billing' },
            { label: 'Cost breakdown' }
          ]
        }
      },
      {
        path: 'settings/organization',
        name: 'settings-organization',
        component: () => import('../pages/account-organization-page.vue'),
        meta: {
          title: `Manage resources - ${ACCOUNT_SETTINGS}`,
          breadcrumbs: [{ label: 'Account settings' }, { label: 'Manage resources' }]
        }
      },
      { path: 'home', redirect: '/console' },
      { path: 'settings/general', redirect: '/console/settings' },
      { path: 'storage', redirect: '/console/object-storage' },
      {
        path: 'storage/:bucket',
        redirect: (to) => `/console/object-storage/${String(to.params.bucket)}`
      },
      { path: 'dns', redirect: '/console/edge-dns' },
      { path: 'dns/:zone', redirect: '/console/edge-dns' },
      { path: 'domains/new', redirect: '/console/domains/create' },
      { path: 'marketplace/integrations', redirect: '/console/marketplace' },
      { path: 'create/templates', redirect: '/console/marketplace/templates' },
      { path: 'account/billing', redirect: '/console/settings/billing' },
      { path: 'account/billing/change-plan', redirect: '/console/settings/billing' },
      { path: 'account/billing/payment-method', redirect: '/console/settings/billing' },
      { path: 'account/billing/costs', redirect: '/console/settings/billing/costs' },
      { path: 'account/usage', redirect: '/console/settings/usage' },
      { path: 'account/users', redirect: '/console/settings/users' },
      { path: 'account/teams', redirect: '/console/settings/teams' },
      { path: 'account/teams/:rest(.+)', redirect: '/console/settings/teams' },
      { path: 'account/tokens', redirect: '/console/settings/tokens' },
      { path: 'account/security', redirect: '/console/settings/mfa' },
      { path: 'account/activity', redirect: '/console/settings/activity' },
      { path: 'activity', redirect: '/console/settings/activity' },
      { path: 'account/organization', redirect: '/console/settings/organization' },
      {
        path: 'account/resources/new',
        redirect: (to) => {
          openWorkspaceCreate(String(to.query.organization ?? ''))
          return { path: '/console/settings/organization', query: {} }
        }
      },
      {
        path: 'account/resources/new-group',
        redirect: (to) => {
          openGroupCreate(String(to.query.organization ?? ''))
          return { path: '/console/settings/organization', query: {} }
        }
      },
      {
        path: 'account/resources/pending-deletion',
        redirect: () => {
          pendingDeletionOpen.value = true
          return '/console/settings/organization'
        }
      },
      { path: 'access-lists', redirect: '/console/network-lists' },
      { path: 'applications/new', redirect: '/console/create' },
      { path: 'services/new', redirect: '/console/resources/new' },
      { path: 'security/rules', redirect: '/console/waf-rules' },
      { path: 'metrics/security', redirect: '/console/real-time-metrics' },
      {
        path: 'metrics/:product',
        redirect: (to) => ({
          path: '/console/real-time-metrics',
          query: { product: String(to.params.product), view: to.query.view }
        })
      },
      {
        path: 'alerts/:id',
        redirect: (to) => ({
          path: '/console/observe/alerts',
          query: { alert: String(to.params.id) }
        })
      },
      { path: 'modules/:name/versions', redirect: '/console/functions' },
      {
        path: 'create/review',
        redirect: (to) =>
          `/console/create/templates/${hubTemplate(String(to.query.template ?? ''))}`
      },
      {
        path: 'create/deploy',
        redirect: (to) =>
          `/console/create/templates/${hubTemplate(String(to.query.template ?? ''))}`
      },
      {
        path: ':path(.*)*',
        name: 'app-not-found',
        component: () => import('../pages/not-found-page.vue'),
        meta: { title: 'Page not found' }
      }
    ]
  },
  { path: '/home/:rest(.*)*', redirect: '/console' },
  {
    path: '/app/:rest(.*)*',
    redirect: (to) => ({
      path: `/console${to.path.slice('/app'.length)}`,
      query: to.query,
      hash: to.hash
    })
  },
  ...CONSOLE_SEGMENTS.map(shortPath),
  { path: '/tickets', redirect: '/console/support' },
  { path: '/activity', redirect: '/console/settings/activity' },
  {
    path: '/customers/:id',
    redirect: (to) => `/console/support/customers/${String(to.params.id)}`
  },
  { path: '/tickets/:id', redirect: (to) => `/console/support/tickets/${String(to.params.id)}` }
]

export default routes
