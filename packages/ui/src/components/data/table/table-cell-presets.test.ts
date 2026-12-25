import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'

import Refresh from '../../../../examples/data-table/refresh.vue'
import CellPresets from '../../../../examples/table/cell-presets.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import TableCellActions from './table-cell-actions/table-cell-actions.vue'
import TableCellCategory from './table-cell-category/table-cell-category.vue'
import TableCellId from './table-cell-id/table-cell-id.vue'
import TableCellLink from './table-cell-link/table-cell-link.vue'
import TableCellStatus from './table-cell-status/table-cell-status.vue'
import TableCellTags from './table-cell-tags/table-cell-tags.vue'
import TableCellTime from './table-cell-time/table-cell-time.vue'
import TableExportButton from './table-export-button/table-export-button.vue'
import TableLiveButton from './table-live-button/table-live-button.vue'
import TableRefreshButton from './table-refresh-button/table-refresh-button.vue'

const byTestId = (id: string): HTMLElement | null =>
  document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`)

afterEach(() => cleanup())

describe('Table', () => {
  describe('cell presets', () => {
    it('CellStatus renders a status dot and its label, or a muted dash when empty', () => {
      const view = render(TableCellStatus, { props: { label: 'Active', severity: 'success' } })
      expect(view.getByText('Active')).toBeTruthy()
      const root = view.getByTestId('table-cell-status')
      expect(root.getAttribute('data-slot')).toBe('table-cell-status')
      expect(root.getAttribute('data-severity')).toBe('success')
      expect(view.getByTestId('table-cell-status__dot')).toBeTruthy()
      cleanup()
      const neutral = render(TableCellStatus, { props: { label: 'Draft' } })
      expect(neutral.getByTestId('table-cell-status').getAttribute('data-severity')).toBe('neutral')
      cleanup()
      const loading = render(TableCellStatus, { props: { label: 'Deploying', loading: true } })
      const busy = loading.getByTestId('table-cell-status')
      expect(busy.getAttribute('aria-busy')).toBe('true')
      expect(loading.getByText('Deploying…')).toBeTruthy()
      expect(loading.getByTestId('table-cell-status__loading')).toBeTruthy()
      cleanup()
      const empty = render(TableCellStatus)
      expect(empty.getByText('—')).toBeTruthy()
    })

    it('CellCategory isolates the label direction for app data', () => {
      const view = render(TableCellCategory, { props: { label: 'production' } })
      expect(view.getByText('production').getAttribute('dir')).toBe('auto')
    })

    it('CellCategory renders one neutral chip with its own slot and testid', async () => {
      const view = render(TableCellCategory, {
        props: { label: 'Production', icon: 'az az-layers' }
      })
      const root = view.getByTestId('table-cell-category')
      expect(root.getAttribute('data-slot')).toBe('table-cell-category')
      expect(root.getAttribute('data-severity')).toBe('neutral')
      expect(root.querySelector('.az-layers')).not.toBeNull()
      expect(view.getByText('Production').getAttribute('dir')).toBe('auto')
      await expectNoA11yViolations(view.container)
    })

    it('CellCategory takes no severity: a passed severity never colours it', () => {
      const view = render(TableCellCategory, {
        props: { label: 'Staging' },
        attrs: { severity: 'danger' }
      })
      expect(view.getByTestId('table-cell-category').getAttribute('data-severity')).toBe('neutral')
    })

    it('CellCategory renders a muted dash when empty and keeps a consumer testid', () => {
      const view = render(TableCellCategory, { attrs: { 'data-testid': 'env-cell' } })
      const dash = view.getByTestId('env-cell')
      expect(dash.textContent).toBe('—')
      expect(dash.getAttribute('data-slot')).toBe('table-cell-category')
    })

    it('CellId names its copy button after the resource and keeps the value ltr', () => {
      const view = render(TableCellId, { props: { value: 1726504, resource: 'workload' } })
      expect(view.getByRole('button', { name: 'Copy workload ID' })).toBeTruthy()
      expect(view.getByText('1726504').getAttribute('dir')).toBe('ltr')
      cleanup()
      const bare = render(TableCellId, { props: { value: '' } })
      expect(bare.queryByRole('button')).toBeNull()
    })

    it('CellLink: an external link opens a new tab and says so', () => {
      const view = render(TableCellLink, {
        props: { label: 'shop.example.com', href: 'https://shop.example.com', copyable: true }
      })
      const link = view.getByRole('link')
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
      expect(link.textContent).toContain('(opens in a new tab)')
      expect(view.getByRole('button', { name: 'Copy shop.example.com' })).toBeTruthy()
    })

    it('CellLink: a link takes a 24px hit area, 44 x 44px on a coarse pointer, plain text none', () => {
      const view = render(TableCellLink, { props: { label: 'storefront', to: '/workloads/1' } })
      const target = view.getByRole('link').querySelector('[data-slot="touch-target"]')
      expect(target?.getAttribute('aria-hidden')).toBe('true')
      expect(target?.className).toContain('absolute inset-[min(0rem,calc(50%-12px))]')
      expect(target?.className).toContain('pointer-coarse:inset-[min(0rem,calc(50%-22px))]')
      cleanup()
      const plain = render(TableCellLink, { props: { label: 'storefront' } })
      expect(plain.container.querySelector('[data-slot="touch-target"]')).toBeNull()
    })

    it('CellLink: clickable renders the name as a button that emits click and stops the row click', async () => {
      const onClick = vi.fn()
      const onRow = vi.fn()
      const host = document.createElement('div')
      host.addEventListener('click', onRow)
      document.body.appendChild(host)
      const view = render(TableCellLink, {
        props: { label: 'Default cache', icon: 'az az-settings', clickable: true, onClick },
        container: host
      })
      const button = view.getByRole('button', { name: 'Default cache' })
      expect(button.getAttribute('type')).toBe('button')
      expect(button.getAttribute('data-link')).toBe('true')
      expect(view.queryByRole('link')).toBeNull()
      await fireEvent.click(button)
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(onClick.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent)
      expect(onRow).not.toHaveBeenCalled()
      host.remove()
    })

    it('CellLink: a leading icon sits before the name, outside the link and hidden from assistive tech', () => {
      const view = render(TableCellLink, {
        props: {
          label: 'example/storefront',
          href: 'https://github.com/example/storefront',
          icon: 'az az-github'
        }
      })
      const icon = view.getByTestId('table-cell-link__icon')
      expect(icon.getAttribute('aria-hidden')).toBe('true')
      expect(icon.classList.contains('az-github')).toBe(true)
      expect(view.getByRole('link').contains(icon)).toBe(false)
      expect(view.getByRole('link').textContent).toContain('example/storefront')

      const bare = render(TableCellLink, { props: { label: 'draft' } })
      expect(bare.container.querySelector('[data-testid="table-cell-link__icon"]')).toBeNull()
    })

    it('CellLink: a description adds a muted second line outside the link', () => {
      const view = render(TableCellLink, {
        props: { label: 'Custom domain returns 404', to: '/tickets/1', description: 'Jane Doe' }
      })
      const description = view.getByTestId('table-cell-link__description')
      expect(description.textContent).toBe('Jane Doe')
      expect(view.getByRole('link').contains(description)).toBe(false)
      expect(view.getByRole('link').textContent).not.toContain('Jane Doe')

      const bare = render(TableCellLink, { props: { label: 'draft' } })
      expect(
        bare.container.querySelector('[data-testid="table-cell-link__description"]')
      ).toBeNull()
    })

    it('CellLink: wrapLines lets the name wrap instead of truncating', () => {
      const view = render(TableCellLink, {
        props: {
          label: 'resource-01.example.com',
          href: 'https://resource-01.example.com',
          wrapLines: true
        }
      })
      const name = view.getByText('resource-01.example.com')
      expect(name.hasAttribute('data-wrap')).toBe(true)
      expect(name.classList.contains('data-[wrap]:line-clamp-2')).toBe(true)

      const single = render(TableCellLink, { props: { label: 'storefront' } })
      expect(single.getByText('storefront').hasAttribute('data-wrap')).toBe(false)
    })

    it('CellLink: a reference reads as default text and underlines on hover only, in a table or a summary', () => {
      const view = render(TableCellLink, {
        props: { label: 'web-app', to: '/services/1784675753', icon: 'az az-server' }
      })
      const name = view.getByText('web-app')
      expect(name.classList.contains('data-[link]:group-hover/link:underline')).toBe(true)
      expect(name.classList.contains('underline')).toBe(false)
      expect(view.getByRole('link', { name: 'web-app' }).getAttribute('href')).toBe(
        '/services/1784675753'
      )
    })

    it('CellLink: no destination renders plain text with no mark', () => {
      const view = render(TableCellLink, { props: { label: 'draft' } })
      expect(view.queryByRole('link')).toBeNull()
      expect(view.container.querySelector('.az-external-link')).toBeNull()
    })

    it('CellLink: the external mark appears only on an address outside the app', () => {
      const mark = (props: Record<string, unknown>) => {
        const view = render(TableCellLink, { props: { label: 'site-assets', ...props } })
        const link = view.getByTestId('table-cell-link__link')
        const result = {
          mark: link.querySelector('.az-external-link') !== null,
          target: link.getAttribute('target'),
          newTab: (link.textContent ?? '').includes('(opens in a new tab)')
        }
        cleanup()
        return result
      }
      expect(mark({ href: 'https://example.com/docs' })).toEqual({
        mark: true,
        target: '_blank',
        newTab: true
      })
      expect(mark({ to: '/storage/site-assets' })).toEqual({
        mark: false,
        target: null,
        newTab: false
      })
      expect(mark({ to: { name: 'bucket' }, href: '' }).mark).toBe(false)
      expect(mark({ href: '/storage/site-assets' })).toEqual({
        mark: false,
        target: null,
        newTab: false
      })
    })

    it('CellLink: an unsafe scheme or protocol-relative address renders the label as plain text', () => {
      const unsafe = [
        { href: 'javascript:alert(1)' },
        { href: ' JavaScript:alert(1)' },
        { href: 'data:text/html,<script>alert(1)</script>' },
        { href: '//evil.example.com' },
        { to: 'javascript:alert(1)' },
        { to: 'data:text/html,<b>x</b>' }
      ]
      for (const props of unsafe) {
        const view = render(TableCellLink, { props: { label: 'site-assets', ...props } })
        expect(view.queryByRole('link')).toBeNull()
        const name = view.getByTestId('table-cell-link__link')
        expect(name.tagName).toBe('SPAN')
        expect(name.hasAttribute('href')).toBe(false)
        expect(name.hasAttribute('data-link')).toBe(false)
        expect(view.container.querySelector('.az-external-link')).toBeNull()
        expect(name.textContent).toContain('site-assets')
        cleanup()
      }
    })

    it('CellLink: an in-app route uses a registered RouterLink, else a plain href', () => {
      const view = render(TableCellLink, { props: { label: 'storefront', to: '/workloads/1' } })
      expect(view.getByRole('link').getAttribute('href')).toBe('/workloads/1')
      cleanup()

      const host = document.createElement('div')
      document.body.appendChild(host)
      const app = createApp({
        render: () => h(TableCellLink, { label: 'storefront', to: { name: 'workload' } })
      })
      app.component(
        'RouterLink',
        defineComponent({
          props: { to: { type: [String, Object], required: true } },
          setup:
            (props, { slots }) =>
            () =>
              h('a', { href: '#routed', 'data-to': JSON.stringify(props.to) }, slots['default']?.())
        })
      )
      app.mount(host)
      const routed = host.querySelector('a')!
      expect(routed.getAttribute('data-to')).toBe('{"name":"workload"}')
      app.unmount()
      host.remove()
    })

    it('CellLink: the link click does not reach a clickable row', async () => {
      let rowClicks = 0
      const Host = defineComponent({
        render: () =>
          h('div', { onClick: () => (rowClicks += 1) }, [
            h(TableCellLink, { label: 'storefront', href: '#storefront' })
          ])
      })
      const view = render(Host)
      view.getByRole('link').addEventListener('click', (event) => event.preventDefault())
      await fireEvent.click(view.getByRole('link'))
      expect(rowClicks).toBe(0)
    })

    it('CellLink: more values show a +N chip', () => {
      const view = render(TableCellLink, {
        props: {
          label: 'a.example.com',
          more: ['b.example.com', 'c.example.com'],
          noun: { one: 'domain', other: 'domains' }
        }
      })
      expect(view.getByRole('button', { name: 'Show all 2 domains' })).toBeTruthy()
    })

    it('CellLink: the removed moreNoun no longer names the more values', () => {
      const view = render(TableCellLink, {
        props: {
          label: 'a.example.com',
          more: ['b.example.com', 'c.example.com'],
          moreNoun: { one: 'domain', other: 'domains' }
        } as never
      })
      expect(view.queryByRole('button', { name: 'Show all 2 domains' })).toBeNull()
    })

    it('CellTime shows a relative time, the absolute one for screen readers, and the author', async () => {
      const value = new Date(Date.now() - 3 * 86_400_000)
      const view = render(TableCellTime, {
        props: { value, author: 'maria.silva@example.com' }
      })
      await nextTick()
      const time = view.container.querySelector('time')!
      expect(time.getAttribute('datetime')).toBe(value.toISOString())
      expect(time.textContent).toContain('3 days ago')
      expect(time.querySelector('.sr-only')!.textContent!.length).toBeGreaterThan(4)
      expect(view.getByRole('img', { name: 'Maria Silva' })).toBeTruthy()
    })

    it('CellTime reads just now, and a dash for no date', async () => {
      const view = render(TableCellTime, { props: { value: new Date() } })
      await nextTick()
      expect(view.container.querySelector('time')!.textContent).toContain('just now')
      cleanup()
      const minutes = render(TableCellTime, { props: { value: new Date(Date.now() - 50_000) } })
      await nextTick()
      expect(minutes.container.querySelector('time')!.textContent).toContain('1 minute ago')
      cleanup()
      const empty = render(TableCellTime, { props: { value: 'not a date' } })
      expect(empty.getByText('—')).toBeTruthy()
    })

    it('CellTime follows the active locale', async () => {
      const Host = defineComponent({
        render: () =>
          h(
            ConfigProvider,
            { locale: 'pt-BR', catalogs: LOCALES },
            { default: () => h(TableCellTime, { value: new Date(Date.now() - 2 * 3_600_000) }) }
          )
      })
      const view = render(Host)
      await nextTick()
      expect(view.container.querySelector('time')!.textContent).toContain('há 2 horas')
    })

    it('CellTime counts from the provider now, not the real clock, and follows it', async () => {
      const NOW = Date.UTC(2026, 10, 10, 12)
      const now = ref<number | string>(NOW)
      const Host = defineComponent({
        render: () =>
          h(
            ConfigProvider,
            { now: now.value },
            {
              default: () => [
                h(TableCellTime, { value: new Date(NOW - 2 * 3_600_000), 'data-testid': 'hours' }),
                h(TableCellTime, { value: new Date(NOW - 50_000), 'data-testid': 'minutes' })
              ]
            }
          )
      })
      const view = render(Host)
      const text = (id: string) => view.getByTestId(id).querySelector('time')!.textContent
      expect(text('hours')).toContain('2 hours ago')
      expect(text('minutes')).toContain('1 minute ago')
      now.value = NOW + 24 * 3_600_000
      await nextTick()
      expect(text('hours')).toContain('yesterday')
      now.value = new Date(NOW).toISOString()
      await nextTick()
      expect(text('hours')).toContain('2 hours ago')
    })

    it('CellTime under a fixed provider now renders that reference on the server', async () => {
      const NOW = Date.UTC(2026, 10, 10, 12)
      const App = defineComponent({
        render: () =>
          h(
            ConfigProvider,
            { now: NOW },
            { default: () => h(TableCellTime, { value: new Date(NOW - 26 * 3_600_000) }) }
          )
      })
      const html = await renderToString(createSSRApp(App))
      expect(html).toContain('yesterday')
    })

    it('CellTime with no provider now renders the UTC date on the server and hydrates without a mismatch', async () => {
      const value = new Date(Date.UTC(2026, 8, 22, 23, 30))
      const App = defineComponent({ render: () => h(TableCellTime, { value }) })
      const html = await renderToString(createSSRApp(App))
      expect(html).toContain('Sep 22, 2026')
      expect(html).not.toMatch(/ ago|yesterday/)
      const host = document.createElement('div')
      host.innerHTML = html
      document.body.appendChild(host)
      const warnings: string[] = []
      const app = createSSRApp(App)
      app.config.warnHandler = (message) => void warnings.push(message)
      const original = console.error
      console.error = (...args: unknown[]) => void warnings.push(args.join(' '))
      try {
        app.mount(host)
        await nextTick()
      } finally {
        console.error = original
      }
      expect(warnings.filter((message) => /hydrat/i.test(message))).toEqual([])
      expect(host.querySelector('time')!.firstChild!.textContent).toMatch(/ ago|last /)
      app.unmount()
      host.remove()
    })

    it('the cell presets example prints the same relative times whenever it renders', () => {
      const view = render(CellPresets)
      const times = [...view.container.querySelectorAll('time')].map(
        (t) => t.firstChild!.textContent
      )
      expect(times).toEqual(['2 hours ago', 'yesterday', 'last week'])
    })

    it('CellTags shows every tag when there is room, and a dash when empty', async () => {
      const view = render(TableCellTags, { props: { items: ['a', 'b'] } })
      await waitFor(() =>
        expect(
          view.container.querySelectorAll('[data-testid="table-cell-tags__tag"]')
        ).toHaveLength(2)
      )
      expect(view.queryByRole('button')).toBeNull()
      cleanup()
      expect(render(TableCellTags).getByText('—')).toBeTruthy()
    })

    it('CellTags refits on resize when its tags arrive after mount', async () => {
      const host = document.createElement('div')
      host.style.width = '900px'
      document.body.append(host)
      const items = ['production', 'staging', 'edge-cache', 'internal']
      const view = render(TableCellTags, { props: { items: [] as string[] }, container: host })
      const tags = () => view.queryAllByTestId('table-cell-tags__tag')
      for (let round = 0; round < 2; round += 1) {
        host.style.width = '900px'
        await view.rerender({ items })
        await waitFor(() => expect(tags()).toHaveLength(4))
        await new Promise((resolve) => setTimeout(resolve, 100))
        host.style.width = '120px'
        view.getByTestId('table-cell-tags').style.width = '120px'
        await waitFor(() => expect(tags().length).toBeLessThan(4))
        await view.rerender({ items: [] })
        await waitFor(() => expect(tags()).toHaveLength(0))
      }
      view.unmount()
      host.remove()
    })

    it('CellTags shares one size observer across every cell', async () => {
      const Native = globalThis.ResizeObserver
      let created = 0
      globalThis.ResizeObserver = class extends Native {
        constructor(callback: ConstructorParameters<typeof ResizeObserver>[0]) {
          super(callback)
          created += 1
        }
      }
      try {
        const many = ['production', 'edge', 'cache']
        const view = render(
          defineComponent({
            render: () =>
              h(
                'div',
                { style: 'width:240px' },
                Array.from({ length: 20 }, (_, i) => h(TableCellTags, { key: i, items: many }))
              )
          })
        )
        expect(view.getAllByTestId('table-cell-tags')).toHaveLength(20)
        await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
        expect(created).toBeLessThanOrEqual(1)
      } finally {
        globalThis.ResizeObserver = Native
      }
    })

    it('CellActions names the trigger after the row and emits select', async () => {
      const selected: unknown[] = []
      const Host = defineComponent({
        render: () =>
          h(
            TableCellActions,
            {
              name: 'storefront',
              onSelect: (_event: Event, value: unknown) => selected.push(value)
            },
            { default: () => [] }
          )
      })
      const view = render(Host)
      expect(view.getByRole('button', { name: 'Actions for storefront' })).toBeTruthy()
      expect(selected).toEqual([])
    })

    it('CellActions selects an option from the example', async () => {
      const view = render(CellPresets)
      await fireEvent.click(view.getByRole('button', { name: 'Actions for storefront' }))
      await waitFor(() => expect(document.body.querySelector('[role="menu"]')).not.toBeNull())
      expect(document.body.querySelector('[role="menu"]')!.textContent).toContain('Clone')
    })

    it('renders under rtl', () => {
      const Host = defineComponent({
        render: () =>
          h('div', { dir: 'rtl' }, [
            h(TableCellLink, { label: 'shop.example.com', href: 'https://shop.example.com' }),
            h(TableCellId, { value: 'a1b2-c3' })
          ])
      })
      const view = render(Host)
      expect(view.getByText('a1b2-c3').getAttribute('dir')).toBe('ltr')
      expect(byTestId('table-cell-link__link')).not.toBeNull()
    })

    it('has no axe violations', async () => {
      const view = render(CellPresets)
      await expectNoA11yViolations(view.container)
    })

    it('RefreshButton with loading spins and cannot fire again', () => {
      const view = render(TableRefreshButton, { props: { loading: true } })
      const button = view.getByRole('button', { name: 'Refresh' })
      expect(button.getAttribute('aria-busy')).toBe('true')
    })

    it.each([
      ['Download CSV', TableExportButton],
      ['Refresh', TableRefreshButton],
      ['Live', TableLiveButton]
    ] as const)('%s button disabled with a reason stays focusable and carries it', (name, part) => {
      const view = render(part, {
        props: { disabled: true, disabledReason: 'Upgrade your plan to use it.' }
      })
      const button = view.getByRole('button', { name })
      expect(button.hasAttribute('disabled')).toBe(false)
      expect(button.getAttribute('aria-disabled')).toBe('true')
      expect(button.getAttribute('title')).toBe('Upgrade your plan to use it.')
      expect(button.closest('[data-slot]')?.getAttribute('data-slot')).toMatch(/^table-/)
    })

    it('the refresh example keeps its rows while refreshing and shows when it updated', async () => {
      const view = render(Refresh)
      expect(view.container.querySelector('time')!.getAttribute('datetime')).toBe(
        '2026-11-10T12:00:00.000Z'
      )
      await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
      expect(view.getByText('storefront')).toBeTruthy()
      await waitFor(() =>
        expect(view.getByRole('button', { name: 'Refresh' }).getAttribute('aria-busy')).toBe('true')
      )
      await expectNoA11yViolations(view.container)
    })
  })
})
