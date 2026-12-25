import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { type Router, RouterView } from 'vue-router'

import { testRouter, withRouter } from '../../test/test-router'
import {
  matchActiveId,
  navPaletteGroups,
  navSections,
  toMenuGroups,
  useAppNavigation,
  type UseAppNavigationReturn
} from './index'

type ProbeWindow = typeof globalThis & { __appNavigationProbe?: number }
const probeWindow = globalThis as ProbeWindow
const PROBE = 'javascript:globalThis.__appNavigationProbe=1'

const settle = () => new Promise((resolve) => setTimeout(resolve, 100))

afterEach(() => {
  delete probeWindow.__appNavigationProbe
})

function setup(router?: Router): UseAppNavigationReturn {
  let api: UseAppNavigationReturn | undefined
  render(
    defineComponent({
      setup() {
        api = useAppNavigation()
        return () => h('div')
      }
    }),
    router ? withRouter(router) : {}
  )
  return api!
}

describe('useAppNavigation', () => {
  it('runs a javascript: URL handed to location.assign, so the probe below can see one', async () => {
    globalThis.location.assign(PROBE)
    await settle()
    expect(probeWindow.__appNavigationProbe).toBe(1)
  })

  it('keeps in-app paths and web links', () => {
    const { hrefOf } = setup()
    expect(hrefOf({ href: '/workloads' })).toBe('/workloads')
    expect(hrefOf({ href: 'https://example.com/docs' })).toBe('https://example.com/docs')
    expect(hrefOf({ href: 'mailto:jane.doe@example.com' })).toBe('mailto:jane.doe@example.com')
    expect(hrefOf({})).toBeUndefined()
    expect(hrefOf({ href: '' })).toBeUndefined()
  })

  it.each([
    PROBE,
    ' JavaScript:alert(1)',
    'java\tscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    '//example.org/phish'
  ])('drops the unsafe href %j', (href) => {
    const { hrefOf } = setup()
    expect(hrefOf({ href })).toBeUndefined()
  })

  it.each(['click', 'keydown'])(
    'does not follow a javascript: href on a %s with no router',
    async (type) => {
      const { follow } = setup()
      const event =
        type === 'click'
          ? new MouseEvent('click', { cancelable: true })
          : new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
      follow(event, { href: PROBE })
      await settle()
      expect(probeWindow.__appNavigationProbe).toBeUndefined()
      expect(event.defaultPrevented).toBe(false)
    }
  )

  it('does not hand an unsafe href to the router', async () => {
    const router = await testRouter()
    const { follow } = setup(router)
    follow(new KeyboardEvent('keydown', { key: 'Enter' }), { href: PROBE })
    await settle()
    expect(router.push).not.toHaveBeenCalled()
    expect(probeWindow.__appNavigationProbe).toBeUndefined()
  })

  it('follows an in-app path with the router', async () => {
    const router = await testRouter()
    const { follow } = setup(router)
    const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
    follow(event, { href: '/workloads' })
    expect(router.push).toHaveBeenCalledWith('/workloads')
    expect(event.defaultPrevented).toBe(true)
  })

  it('renders no href for an unsafe row in the menu tree', () => {
    const { hrefOf } = setup()
    const [group] = toMenuGroups(
      [
        {
          items: [
            { id: 'home', label: 'Home', href: '/' },
            { id: 'bad', label: 'Bad', href: PROBE }
          ]
        }
      ],
      hrefOf
    )
    expect(group!.items[0]!.href).toBe('/')
    expect(group!.items[1]!.href).toBeUndefined()
  })

  it('carries the language of a row label into the menu tree, nested rows included', () => {
    const { hrefOf } = setup()
    const [group] = toMenuGroups(
      [
        {
          items: [
            { id: 'brand', label: 'Brand', lang: 'en', href: '/brand' },
            {
              id: 'docs',
              label: 'Documentos',
              children: [{ id: 'logo', label: 'Logo', lang: 'en', href: '/logo' }]
            }
          ]
        }
      ],
      hrefOf
    )
    expect(group!.items[0]!.lang).toBe('en')
    expect(group!.items[1]!.lang).toBeUndefined()
    expect(group!.items[1]!.children![0]!.lang).toBe('en')
  })

  it('never matches an unsafe row as the active one', () => {
    const { hrefOf } = setup()
    expect(
      matchActiveId([{ items: [{ id: 'bad', label: 'Bad', href: PROBE }] }], '/', hrefOf)
    ).toBe('')
  })

  it('matches the app root only exactly, so an unmapped page under a base path marks nothing', () => {
    const { hrefOf } = setup()
    const groups = [
      {
        items: [
          { id: 'home', label: 'Overview', href: '/app' },
          { id: 'deployments', label: 'Deployments', href: '/app/deployments' },
          { id: 'domains', label: 'Domains', href: '/app/domains' }
        ]
      }
    ]
    expect(matchActiveId(groups, '/app', hrefOf)).toBe('home')
    expect(matchActiveId(groups, '/app/services/1020655', hrefOf)).toBe('')
    expect(matchActiveId(groups, '/app/deployments/1048207', hrefOf)).toBe('deployments')
  })

  it('lists only enabled rows with a destination in the palette', () => {
    const blocks = navPaletteGroups([
      {
        label: 'Main',
        items: [
          { id: 'home', label: 'Home', href: '/' },
          { id: 'off', label: 'Off', href: '/off', disabled: true },
          { id: 'none', label: 'None' }
        ]
      }
    ])
    expect(blocks.flatMap((block) => block.items.map((item) => item.id))).toEqual(['home'])
  })
})

describe('useAppNavigation currentPage', () => {
  it('keeps the page when a route only adds an overlay view over the same page', async () => {
    const view = (name: string) => ({ name, render: () => h('div') })
    const table = view('Table')
    const dialog = view('Dialog')
    const details = view('Details')
    const router = await testRouter('/resources', [
      { path: '/resources', component: table },
      { path: '/resources/:id/delete', components: { default: table, dialog } },
      { path: '/resources/:id', component: details }
    ])
    const { currentPage } = setup(router)
    expect(currentPage.value).toBe('/resources')
    await router.replace('/resources/1/delete')
    expect(currentPage.value).toBe('/resources')
    await router.replace('/resources')
    expect(currentPage.value).toBe('/resources')
    await router.replace('/resources/1')
    expect(currentPage.value).toBe('/resources/1')
    await router.replace('/resources/2')
    expect(currentPage.value).toBe('/resources/2')
  })

  it('keeps the page across the child routes of one nested page, and moves on when its params change', async () => {
    const view = (name: string) => ({ name, render: () => h('div') })
    const router = await testRouter('/resources/1', [
      { path: '/resources', component: view('Table') },
      {
        path: '/resources/:id',
        component: view('Resource'),
        children: [
          { path: '', component: view('Overview') },
          { path: 'edit', component: view('Settings') }
        ]
      }
    ])
    const { currentPage } = setup(router)
    expect(currentPage.value).toBe('/resources/1')
    await router.replace('/resources/1/edit')
    expect(currentPage.value).toBe('/resources/1')
    await router.replace('/resources/1')
    expect(currentPage.value).toBe('/resources/1')
    await router.replace('/resources/2/edit')
    expect(currentPage.value).toBe('/resources/2/edit')
    await router.replace('/resources')
    expect(currentPage.value).toBe('/resources')
  })

  it('reads the page one level under the route that renders the layout', async () => {
    let api: UseAppNavigationReturn | undefined
    const probe = defineComponent({
      setup() {
        api = useAppNavigation()
        return () => h('div')
      }
    })
    const shell = defineComponent({
      name: 'Shell',
      setup: () => () => h('div', [h(probe), h(RouterView)])
    })
    const view = (name: string) => ({ name, render: () => h('div') })
    const router = await testRouter('/app/resources', [
      {
        path: '/app',
        component: shell,
        children: [
          { path: 'resources', component: view('Table') },
          { path: 'workloads', component: view('Workloads') },
          {
            path: 'resources/:id',
            component: view('Resource'),
            children: [
              { path: '', component: view('Overview') },
              { path: 'edit', component: view('Settings') }
            ]
          }
        ]
      }
    ])
    render(RouterView, withRouter(router))
    const currentPage = api!.currentPage
    expect(currentPage.value).toBe('/app/resources')
    await router.replace('/app/workloads')
    expect(currentPage.value).toBe('/app/workloads')
    await router.replace('/app/resources/1')
    expect(currentPage.value).toBe('/app/resources/1')
    await router.replace('/app/resources/1/edit')
    expect(currentPage.value).toBe('/app/resources/1')
    await router.replace('/app/resources')
    expect(currentPage.value).toBe('/app/resources')
  })
})

describe('navSections', () => {
  it('lists the labelled groups of a group in its place, after its own rows', () => {
    const profile = { id: 'profile', label: 'Profile' }
    const billing = { id: 'billing', label: 'Billing' }
    const home = { id: 'home', label: 'Home' }

    expect(
      navSections([
        { id: 'overview', label: 'Overview', items: [home] },
        {
          id: 'settings',
          label: 'Settings',
          items: [],
          groups: [
            { label: 'Account', items: [profile] },
            { label: 'Organization', items: [billing] }
          ]
        }
      ]).map((group) => [group.label, group.items.map((item) => item.id)])
    ).toEqual([
      ['Overview', ['home']],
      ['Account', ['profile']],
      ['Organization', ['billing']]
    ])
  })
})
