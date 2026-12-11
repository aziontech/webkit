import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'

import { resources } from '../lib/store'

const RESOURCES = 'Resources'
const SUPPORT = 'Support'
const FIRST_RESOURCE = '/app/resources/1020655'

const consoleShell = () => import('../components/console-shell.vue')

const assistantPage = () =>
  Promise.all([
    import('../pages/ai-chat-page.vue'),
    import('../blocks/shell-console-parts-agent-history.vue')
  ]).then(([page]) => page)

const tableViewPage = () => import('../pages/table-view-page.vue')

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
    path: '/app/support/tickets/new',
    name: 'support-ticket-create',
    component: () => import('../pages/support-create-ticket-page.vue'),
    meta: { shell: 'focused', title: `Create ticket - ${SUPPORT}` }
  },
  {
    path: '/app',
    component: consoleShell,
    redirect: '/app/resources',
    children: [
      {
        path: 'resources',
        name: 'resources',
        component: tableViewPage,
        meta: { title: RESOURCES, home: true }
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
        name: 'resource',
        component: () => import('../pages/details-page.vue'),
        meta: { title: resourceTitle(''), example: FIRST_RESOURCE }
      },
      {
        path: 'resources/:id/edit',
        name: 'resource-edit',
        component: () => import('../pages/edit-resource-page.vue'),
        meta: { title: resourceTitle('Edit'), example: `${FIRST_RESOURCE}/edit` }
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
        path: 'settings',
        name: 'settings',
        component: () => import('../pages/settings-form-page.vue'),
        meta: {
          title: 'Preferences - Account settings',
          breadcrumbs: [{ label: 'Account settings' }, { label: 'Preferences' }]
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
        meta: { shell: 'copilot', title: 'Agent', example: '/app/assistant/c/security-review' }
      },
      {
        path: 'assistant/mcp-app',
        name: 'assistant-mcp-app',
        component: () => import('../pages/ai-chat-mcp-app-page.vue'),
        meta: { shell: 'copilot', title: 'Agent' }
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
        path: 'settings/api-keys',
        name: 'api-keys',
        component: () => import('../pages/settings-api-key-page.vue'),
        meta: {
          title: 'Integration keys - Account settings',
          breadcrumbs: [{ label: 'Account settings' }, { label: 'Integration keys' }]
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
