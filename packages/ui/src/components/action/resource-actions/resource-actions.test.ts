import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h } from 'vue'

import Default from '../../../../examples/resource-actions/default.vue'
import DeleteAndWait from '../../../../examples/resource-actions/delete-and-wait.vue'
import DisabledAction from '../../../../examples/resource-actions/disabled-action.vue'
import PageHeader from '../../../../examples/resource-actions/page-header.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import { describeMenuPattern } from '../../../test/patterns'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import ResourceActions from './resource-actions.vue'

const EDIT = { value: 'edit', label: 'Edit', icon: 'az az-pencil' }
const COPY = { value: 'copy', label: 'Copy ID' }
const DELETE = { value: 'delete', label: 'Delete', severity: 'danger' as const }
const LOGS = '/real-time-events?domain=shop.example.com&period=15m'
const METRICS = '/real-time-metrics?product=applications&domain=shop.example.com'

const panel = () => document.querySelector<HTMLElement>('[role="menu"]')

const groups = () =>
  Array.from(panel()?.querySelectorAll('[role="group"]') ?? []).map((group) =>
    Array.from(group.querySelectorAll('[role="menuitem"]')).map((item) => item.textContent?.trim())
  )

const open = async (view: ReturnType<typeof render>) => {
  await userEvent.click(view.getByTestId('resource-actions__trigger'))
  await waitFor(() => expect(panel()).not.toBeNull())
}

describe('ResourceActions', () => {
  it('adds View logs and View metrics after the everyday actions and gives danger its own last group', async () => {
    const view = render(ResourceActions, {
      props: {
        name: 'shop.example.com',
        items: [DELETE, EDIT, COPY],
        logsHref: LOGS,
        metricsHref: METRICS
      }
    })
    await open(view)
    expect(groups()).toEqual([['Edit', 'Copy ID', 'View logs', 'View metrics'], ['Delete']])
    const logs = view.getByRole('menuitem', { name: 'View logs' })
    expect(logs).toHaveAttribute('href', LOGS)
    expect(logs.querySelector('.az-real-time-events')).not.toBeNull()
    const metrics = view.getByRole('menuitem', { name: 'View metrics' })
    expect(metrics).toHaveAttribute('href', METRICS)
    expect(metrics.querySelector('.az-real-time-metrics')).not.toBeNull()
  })

  it.each([
    [{ logsHref: LOGS }, 'View logs', 'logs'],
    [{ metricsHref: METRICS }, 'View metrics', 'metrics']
  ])('draws only the link of %o and reports its value', async (props, name, value) => {
    const onSelect = vi.fn()
    const view = render(ResourceActions, { props: { ...props, onSelect } })
    await open(view)
    expect(groups()).toEqual([[name]])
    await userEvent.click(view.getByRole('menuitem', { name }))
    expect(onSelect.mock.calls[0]?.[1]).toBe(value)
  })

  it('leaves both links out with no address', async () => {
    const view = render(ResourceActions, { props: { items: [EDIT, DELETE] } })
    await open(view)
    expect(groups()).toEqual([['Edit'], ['Delete']])
  })

  it('draws View logs in a group of its own when every action is destructive', async () => {
    const view = render(ResourceActions, { props: { items: [DELETE], logsHref: LOGS } })
    await open(view)
    expect(groups()).toEqual([['View logs'], ['Delete']])
  })

  it('keeps the groups of a list of lists and adds View logs to the last everyday one', async () => {
    const view = render(ResourceActions, {
      props: { items: [[EDIT], [COPY, DELETE]], logsHref: LOGS }
    })
    await open(view)
    expect(groups()).toEqual([['Edit'], ['Copy ID', 'View logs'], ['Delete']])
  })

  it('never changes the items it is given', async () => {
    const items = [EDIT, DELETE]
    const view = render(ResourceActions, { props: { items, logsHref: LOGS } })
    await view.rerender({ logsHref: `${LOGS}&status=500` })
    await open(view)
    expect(items).toEqual([EDIT, DELETE])
    expect(groups()).toEqual([['Edit', 'View logs'], ['Delete']])
  })

  it('renders nothing with no action and no address', () => {
    const view = render(ResourceActions, { props: { name: 'shop.example.com', items: [[]] } })
    expect(view.queryByTestId('resource-actions')).toBeNull()
  })

  it.each([
    [{ name: 'shop.example.com' }, 'Actions for shop.example.com'],
    [{ label: 'Zone actions' }, 'Zone actions'],
    [{ name: 'shop.example.com', label: 'Zone actions' }, 'Zone actions'],
    [{}, 'Resource actions']
  ])('names the button for %o', (props, name) => {
    const view = render(ResourceActions, { props: { items: [EDIT], ...props } })
    expect(view.getByRole('button', { name })).toBeVisible()
  })

  it('shows its name in a tooltip only when no name is beside it', async () => {
    const view = render(ResourceActions, { props: { items: [EDIT], label: 'Zone actions' } })
    await userEvent.hover(view.getByTestId('resource-actions__trigger'))
    await waitFor(() =>
      expect(document.querySelector('[role="tooltip"]')?.textContent).toContain('Zone actions')
    )
    await userEvent.unhover(view.getByTestId('resource-actions__trigger'))
    view.unmount()

    const row = render(ResourceActions, { props: { items: [EDIT], name: 'shop.example.com' } })
    await userEvent.hover(row.getByTestId('resource-actions__trigger'))
    await new Promise((resolve) => setTimeout(resolve, 600))
    expect(document.querySelector('[role="tooltip"]:popover-open')).toBeNull()
  })

  it('emits select with the event first and closes', async () => {
    const onSelect = vi.fn()
    const view = render(ResourceActions, { props: { items: [EDIT, DELETE], onSelect } })
    await open(view)
    await userEvent.click(view.getByRole('menuitem', { name: 'Delete' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect.mock.calls[0]?.[0]).toBeInstanceOf(Event)
    expect(onSelect.mock.calls[0]?.[1]).toBe('delete')
    await waitFor(() => expect(panel()).toBeNull())
  })

  it.each(['small', 'medium'] as const)('draws the %s button', (size) => {
    const view = render(ResourceActions, { props: { items: [EDIT], size } })
    expect(view.getByTestId('resource-actions__trigger')).toHaveAttribute('data-size', size)
  })

  it('passes attributes and a test id to the root', () => {
    const view = render(ResourceActions, {
      props: { items: [EDIT] },
      attrs: { 'data-testid': 'zone-menu', class: 'ms-auto' }
    })
    expect(view.getByTestId('zone-menu')).toHaveClass('ms-auto')
    expect(view.getByTestId('zone-menu__trigger')).toBeVisible()
  })

  it.each([
    ['en', 'Actions for shop', 'View logs', 'View metrics'],
    ['pt-BR', 'Ações de shop', 'Ver logs', 'Ver métricas'],
    ['es', 'Acciones de shop', 'Ver logs', 'Ver métricas']
  ])('speaks %s', async (locale, name, logs, metrics) => {
    const view = render({
      render: () =>
        h(
          ConfigProvider,
          { locale, catalogs: LOCALES },
          {
            default: () =>
              h(ResourceActions, { name: 'shop', logsHref: LOGS, metricsHref: METRICS })
          }
        )
    })
    await userEvent.click(await view.findByRole('button', { name }))
    expect(await view.findByRole('menuitem', { name: logs })).toBeVisible()
    expect(view.getByRole('menuitem', { name: metrics })).toBeVisible()
  })

  it('sets data-state on the root with the menu', async () => {
    const view = render(Default)
    const root = view.getByTestId('resource-actions')
    expect(root).toHaveAttribute('data-state', 'closed')
    await open(view)
    expect(root).toHaveAttribute('data-state', 'open')
  })

  it('says why an action is disabled', async () => {
    const view = render(DisabledAction)
    await open(view)
    const item = view.getByRole('menuitem', { name: /Delete/ })
    expect(item).toHaveAttribute('aria-disabled', 'true')
    expect(item).toHaveAccessibleDescription('Used by 2 applications. Remove it from them first.')
  })

  it('opens a confirmation that waits and closes by itself', async () => {
    const view = render(DeleteAndWait)
    await open(view)
    await userEvent.click(view.getByRole('menuitem', { name: 'Delete' }))
    await userEvent.click(await view.findByRole('button', { name: 'Delete domain' }))
    expect(view.getByRole('alertdialog')).toBeVisible()
    await waitFor(() => expect(view.queryByRole('alertdialog')).toBeNull(), { timeout: 3000 })
    expect(view.getByText('shop.example.com was deleted.')).toBeVisible()
  })

  it.each([
    ['row', Default],
    ['page header', PageHeader]
  ])('has no accessibility violations open in a %s', async (_, Example) => {
    const view = render(Example)
    await open(view)
    await expectNoA11yViolations(view.container as HTMLElement)
    await expectNoA11yViolations(panel()!)
  })
})

describeMenuPattern(Default)
