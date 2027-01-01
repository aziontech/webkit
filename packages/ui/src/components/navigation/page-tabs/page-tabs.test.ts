import '../../../test/reflow.css'

import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/page-tabs/default.vue'
import FormColumn from '../../../../examples/page-tabs/form-column.vue'
import WithActions from '../../../../examples/page-tabs/with-actions.vue'
import WithMenu from '../../../../examples/page-tabs/with-menu.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import { describeTabsPattern } from '../../../test/patterns'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import TabsTrigger from '../tabs/tabs-trigger.vue'
import PageTabs from './page-tabs.vue'

const harness = (initial: string, testId?: string) => {
  const value = ref<string | number | null>(initial)
  const Harness = defineComponent({
    setup: () => () =>
      h(
        PageTabs,
        {
          modelValue: value.value,
          'onUpdate:modelValue': (next: string | number | null) => {
            value.value = next
          },
          ...(testId ? { 'data-testid': testId } : {})
        },
        {
          default: () => [
            h(TabsTrigger, { value: 'overview', label: 'Overview' }),
            h(TabsTrigger, { value: 'settings', label: 'Settings' })
          ]
        }
      )
  })
  return { Harness, value }
}

describe('PageTabs', () => {
  it('renders the strip with a tablist and the default testid', () => {
    const { Harness } = harness('overview')
    const { getByTestId, getByRole, getAllByRole } = within(
      render(Harness).container as HTMLElement
    )

    expect(getByTestId('page-tabs')).toBeTruthy()
    expect(getByRole('tablist')).toBeTruthy()
    expect(getAllByRole('tab')).toHaveLength(2)
  })

  it('passes align to the tab list, start by default', () => {
    const tabs = () => [
      h(TabsTrigger, { value: 'overview', label: 'Overview' }),
      h(TabsTrigger, { value: 'settings', label: 'Settings' })
    ]
    const start = render(PageTabs, { slots: { default: tabs } })
    expect(within(start.container as HTMLElement).getByRole('tablist').dataset.align).toBe('start')
    start.unmount()

    const centred = render(PageTabs, { props: { align: 'center' }, slots: { default: tabs } })
    expect(within(centred.container as HTMLElement).getByRole('tablist').dataset.align).toBe(
      'center'
    )
  })

  it('honours a consumer data-testid', () => {
    const { Harness } = harness('overview', 'service-tabs')
    const { getByTestId } = within(render(Harness).container as HTMLElement)

    expect(getByTestId('service-tabs__tabs')).toBeTruthy()
  })

  it('reflects v-model and updates it when a tab is picked', async () => {
    const { Harness, value } = harness('overview')
    const { getByRole } = within(render(Harness).container as HTMLElement)

    expect(getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected')).toBe('true')

    await fireEvent.click(getByRole('tab', { name: 'Settings' }))

    expect(value.value).toBe('settings')
    expect(getByRole('tab', { name: 'Settings' }).getAttribute('aria-selected')).toBe('true')
  })

  it('selects the first tab when no v-model is bound', async () => {
    const view = render(PageTabs, {
      slots: {
        default: () => [
          h(TabsTrigger, { value: 'overview', label: 'Overview' }),
          h(TabsTrigger, { value: 'settings', label: 'Settings' }),
          h(TabsTrigger, { value: 'logs', label: 'Logs' })
        ]
      }
    })
    await nextTick()
    const { getByRole } = within(view.container as HTMLElement)

    expect(view.emitted('update:modelValue')).toEqual([['overview']])
    expect(getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected')).toBe('true')
    expect(getByRole('tab', { name: 'Logs' }).getAttribute('aria-selected')).toBe('false')
  })

  it('renders the actions region only when given', () => {
    expect(
      within(render(Default).container as HTMLElement).queryByTestId('page-tabs__actions')
    ).toBeNull()

    const actions = within(render(WithActions).container as HTMLElement).getByTestId(
      'page-tabs__actions'
    )
    expect(within(actions).getByRole('button', { name: 'Deploy' })).toBeTruthy()
  })

  it('draws the actions of the resource in one named menu and reports the pick', async () => {
    const menu = [{ value: 'copy-url', label: 'Copy URL', icon: 'az az-copy' }]
    const view = render(PageTabs, {
      props: { menu, menuLabel: 'Resource actions' },
      slots: { default: () => h(TabsTrigger, { value: 'overview', label: 'Overview' }) }
    })
    await userEvent.click(await view.findByRole('button', { name: 'Resource actions' }))
    expect(await screen.findAllByRole('menuitem')).toHaveLength(1)
    await userEvent.click(screen.getByRole('menuitem', { name: 'Copy URL' }))
    const [event, value] = view.emitted<unknown[]>('menu-select')?.[0] ?? []
    expect(event).toBeInstanceOf(Event)
    expect(value).toBe('copy-url')
    await view.rerender({ menu: [] })
    expect(view.queryByTestId('page-tabs__menu')).toBeNull()
  })

  it.each([
    [{ logsHref: '#logs' }, [['View logs', '#logs']]],
    [{ metricsHref: '#metrics' }, [['View metrics', '#metrics']]],
    [
      { logsHref: '#logs', metricsHref: '#metrics' },
      [
        ['View logs', '#logs'],
        ['View metrics', '#metrics']
      ]
    ]
  ])('adds the links of the resource to the menu from %o', async (props, links) => {
    const view = render(PageTabs, {
      props,
      slots: { default: () => h(TabsTrigger, { value: 'overview', label: 'Overview' }) }
    })
    await userEvent.click(await view.findByRole('button', { name: 'Resource actions' }))
    await screen.findByRole('menu')
    expect(
      screen
        .getAllByRole('menuitem')
        .map((item) => [item.textContent?.trim(), item.getAttribute('href')])
    ).toEqual(links)
  })

  it.each([
    ['en', 'Resource actions'],
    ['pt-BR', 'Ações do recurso'],
    ['es', 'Acciones del recurso']
  ])('names the menu in %s when the page gives it no name', async (locale, name) => {
    const view = render({
      render: () =>
        h(
          ConfigProvider,
          { locale, catalogs: LOCALES },
          {
            default: () =>
              h(
                PageTabs,
                { menu: [{ value: 'copy-url', label: 'Copy URL' }] },
                { default: () => h(TabsTrigger, { value: 'overview', label: 'Overview' }) }
              )
          }
        )
    })
    expect(await view.findByRole('button', { name })).toBeVisible()
  })

  it.each([
    [320, 'ltr'],
    [390, 'ltr'],
    [390, 'rtl'],
    [1280, 'ltr'],
    [1280, 'rtl']
  ] as const)('keeps the menu at the end of the tabs line at %i px in %s', async (width, dir) => {
    await page.viewport(width, 800)
    document.documentElement.dir = dir
    try {
      const view = render(WithMenu)
      const trigger = await view.findByRole('button', { name: 'Resource actions' })
      const box = trigger.getBoundingClientRect()
      const tabs = view.getByRole('tablist').getBoundingClientRect()
      const deploy = view.getByRole('button', { name: 'Deploy' }).getBoundingClientRect()
      await waitFor(() =>
        expect(Math.abs((box.top + box.bottom - tabs.top - tabs.bottom) / 2)).toBeLessThan(2)
      )
      const row = view.getByTestId('page-tabs__row').getBoundingClientRect()
      const style = getComputedStyle(view.getByTestId('page-tabs__row'))
      const inset = Number.parseFloat(style.paddingInlineEnd)
      const gap = dir === 'rtl' ? box.left - row.left : row.right - box.right
      expect(gap).toBeCloseTo(inset, 0)
      if (width < 576) expect(deploy.top).toBeGreaterThanOrEqual(box.bottom)
      else expect(deploy.top).toBeLessThan(box.bottom)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width)
    } finally {
      document.documentElement.dir = ''
      await page.viewport(414, 896)
    }
  })

  it('lines the tab row up with the full width by default', () => {
    const { Harness } = harness('overview')
    const { getByTestId } = within(render(Harness).container as HTMLElement)

    expect(getByTestId('page-tabs').getAttribute('data-column')).toBe('full')
  })

  it.each(['data', 'form', 'focused'] as const)('mirrors column=%s on the root', (column) => {
    const { getByTestId } = within(
      render(PageTabs, {
        props: { column },
        slots: { default: () => h(TabsTrigger, { value: 'overview', label: 'Overview' }) }
      }).container as HTMLElement
    )

    expect(getByTestId('page-tabs').getAttribute('data-column')).toBe(column)
    expect(getByTestId('page-tabs__row').contains(getByTestId('page-tabs__tabs'))).toBe(true)
  })

  it('renders the form column example with its tabs', () => {
    const { getByTestId, getAllByRole } = within(render(FormColumn).container as HTMLElement)

    expect(getByTestId('page-tabs').getAttribute('data-column')).toBe('form')
    expect(getAllByRole('tab')).toHaveLength(3)
  })

  it('has no accessibility violations', async () => {
    await expectNoA11yViolations(render(Default).container)
    await expectNoA11yViolations(render(WithActions).container)
    await expectNoA11yViolations(render(FormColumn).container)
    await expectNoA11yViolations(render(WithMenu).container)
  })
})

describeTabsPattern(Default, {
  known: {
    'tab-controls':
      'PageTabs switches the page below it, which renders no tabpanel (KNOWN_FAILURES.md)'
  }
})
