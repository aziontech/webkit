import { render, screen, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { computed, defineComponent, h } from 'vue'
import {
  createMemoryHistory,
  createRouter,
  type RouteLocationNormalized,
  type RouteRecordRaw,
  RouterView,
  useRoute,
  useRouter
} from 'vue-router'

import DetailResource, {
  type ResourceDetailTab
} from '../../../../blocks/detail/detail-resource/detail-resource.vue'
import { sampleResource } from '../../../../blocks/detail/detail-resource/sample'
import ConsoleLayout from '../../../components/layout/console-layout/console-layout.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const TabOutlet = defineComponent({ render: () => null })

const ResourcePage = defineComponent({
  setup() {
    const route = useRoute()
    const router = useRouter()
    const tab = computed({
      get: () => (route.meta.tab ?? 'overview') as ResourceDetailTab,
      set: (next: ResourceDetailTab) =>
        router.push(`/resources/${route.params.id}${next === 'overview' ? '' : `/${next}`}`)
    })
    return () =>
      h('div', [
        h(DetailResource, {
          resource: sampleResource,
          tab: tab.value,
          'onUpdate:tab': (next: ResourceDetailTab) => (tab.value = next)
        }),
        h(RouterView)
      ])
  }
})

const tabs = ['versions', 'build', 'deployments', 'settings'] as const

const legacyTab = (to: RouteLocationNormalized) =>
  typeof to.query.tab === 'string' && to.path === `/resources/${String(to.params.id)}`
    ? { path: `${to.path}/${to.query.tab}`, query: {}, replace: true }
    : true

const routes: RouteRecordRaw[] = [
  { path: '/resources', component: defineComponent({ render: () => h('h1', 'Resources') }) },
  {
    path: '/resources/:id',
    component: ResourcePage,
    beforeEnter: legacyTab,
    children: [
      { path: '', component: TabOutlet, meta: { tab: 'overview' } },
      ...tabs.map((tab) => ({ path: tab, component: TabOutlet, meta: { tab } }))
    ]
  }
]

const mount = async (path: string) => {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  await router.isReady()
  render(
    defineComponent({
      render: () =>
        h('div', { style: { width: '1200px' } }, [
          h(ConsoleLayout, { navigation: [] }, { default: () => h(RouterView) })
        ])
    }),
    { global: { plugins: [router] } }
  )
  return router
}

describe('detail tab routes', () => {
  it('moves a tab press to its child route and keeps focus on the tab', async () => {
    const router = await mount('/resources/web-app')
    await frame()
    const versions = screen.getByRole('tab', { name: 'Versions' })
    await userEvent.click(versions)
    await waitFor(() => expect(router.currentRoute.value.path).toBe('/resources/web-app/versions'))
    await frame()
    await frame()
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Versions' }))
    expect(screen.getByRole('tab', { name: 'Versions' }).getAttribute('aria-selected')).toBe('true')

    await userEvent.click(screen.getByRole('tab', { name: 'Overview' }))
    await waitFor(() => expect(router.currentRoute.value.path).toBe('/resources/web-app'))
    await frame()
    await frame()
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Overview' }))
  })

  it('moves focus to the h1 when the route leaves for another page', async () => {
    const router = await mount('/resources/web-app/build')
    await frame()
    await userEvent.click(screen.getByRole('tab', { name: 'Build' }))
    await router.push('/resources')
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole('heading', { level: 1, name: 'Resources' })
      )
    )
  })

  it('redirects an old ?tab= link to the tab path', async () => {
    const router = await mount('/resources/web-app?tab=build')
    expect(router.currentRoute.value.fullPath).toBe('/resources/web-app/build')
    expect(screen.getByRole('tab', { name: 'Build' }).getAttribute('aria-selected')).toBe('true')
  })
})
