import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import type { Router } from 'vue-router'

import { testRouter, withRouter } from '../../test/test-router'
import {
  matchActiveId,
  navPaletteGroups,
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
})
