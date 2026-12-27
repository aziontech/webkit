import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import NetworkListDetail from '../../../../blocks/view/view-network-lists/parts/network-list-detail.vue'
import { sampleNetworkLists } from '../../../../blocks/view/view-network-lists/sample'
import DetailError from '../../../../blocks/view/view-network-lists/variants/detail-error.vue'
import Empty from '../../../../blocks/view/view-network-lists/variants/empty.vue'
import Loading from '../../../../blocks/view/view-network-lists/variants/loading.vue'
import NoMatch from '../../../../blocks/view/view-network-lists/variants/no-match.vue'
import ViewNetworkLists from '../../../../blocks/view/view-network-lists/view-network-lists.vue'
import { expectNoA11yViolations } from '../../axe'

const viewNetworkListsProps = { networkLists: sampleNetworkLists }

const rows = () => Array.from(document.body.querySelectorAll<HTMLElement>('[data-focus-row]'))
const rowOf = (name: string) => rows().find((row) => row.textContent?.includes(name))
const button = (root: Element, name: string) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find(
    (el) => el.textContent?.trim() === name || el.getAttribute('aria-label') === name
  )
const confirmDialog = () =>
  waitFor(() => {
    const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
    expect(el).not.toBeNull()
    return el!
  })
const menuItem = async (rowName: string, label: string) => {
  await fireEvent.click(document.body.querySelector(`button[aria-label="Actions for ${rowName}"]`)!)
  const item = await waitFor(() => {
    const el = Array.from(document.body.querySelectorAll<HTMLElement>('[role=menuitem]')).find(
      (node) => node.textContent?.trim() === label
    )
    expect(el).toBeTruthy()
    return el!
  })
  await fireEvent.click(item)
}

describe('view/view-network-lists block', () => {
  it('links each list to its page and shows its type and status', async () => {
    const view = render(ViewNetworkLists, { props: viewNetworkListsProps })
    await waitFor(() => expect(rows().length).toBe(10))
    const row = rowOf('Blocked scanners')!
    expect(row.textContent).toContain('IP/CIDR')
    expect(row.textContent).toContain('Active')
    expect(row.querySelector('a')!.getAttribute('href')).toBe('/network-lists/7412')
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('shows skeleton rows while loading', () => {
    const view = render(Loading)
    expect(view.container.querySelector('[aria-busy="true"]')).not.toBeNull()
  })

  it('replaces the table with a danger alert whose Try again emits retry', async () => {
    const view = render(ViewNetworkLists, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('The API answered 503.')
    expect(view.container.querySelector('table, [role=grid]')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('keeps one Create in the empty card, which emits create', async () => {
    const view = render(Empty)
    await waitFor(() => expect(view.container.textContent).toContain('No network lists yet'))
    const creates = view.getAllByRole('button', { name: 'Create network list' })
    expect(creates).toHaveLength(1)
    const page = render(ViewNetworkLists, { props: { networkLists: [] } })
    await fireEvent.click(button(page.container, 'Create network list')!)
    expect(page.emitted('create')).toHaveLength(1)
  })

  it('keeps Create focusable but disabled with the reason it is given, on the page and the empty card', async () => {
    const reason = 'Creating network lists is coming soon.'
    for (const networkLists of [undefined, []]) {
      const view = render(ViewNetworkLists, {
        props: { networkLists, createDisabledReason: reason }
      })
      const create = await waitFor(() => {
        const found = button(view.container, 'Create network list')
        expect(found).toBeTruthy()
        return found!
      })
      expect(create).toHaveAttribute('aria-disabled', 'true')
      expect(create).toHaveAttribute('title', reason)
      await fireEvent.click(create)
      expect(view.emitted('create')).toBeUndefined()
      view.unmount()
    }
  })

  it('says no list matches the starting search', async () => {
    const view = render(NoMatch)
    await waitFor(() => expect(view.container.textContent).toContain('No matching network lists'))
  })

  it('shows the starting search as a token the reader can remove', async () => {
    const view = render(ViewNetworkLists, {
      props: { ...viewNetworkListsProps, defaultText: 'partner' }
    })
    await waitFor(() => expect(rows()).toHaveLength(1))
    const token = view.container.querySelector<HTMLElement>('[data-testid$="__token"]')
    expect(token?.textContent).toContain('partner')
    await fireEvent.click(token!.querySelector('[data-testid$="__remove"]')!)
    await waitFor(() => expect(rows()).toHaveLength(10))
  })

  it('emits row-action for Clone and on Enter', async () => {
    const view = render(ViewNetworkLists, { props: { networkLists: sampleNetworkLists } })
    await waitFor(() => expect(rows().length).toBe(10))
    await menuItem('Office egress', 'Clone')
    const cloned = view.emitted<[Event, { value: string; list: { id: string } }]>('row-action')
    expect(cloned[0]![1]).toMatchObject({ value: 'duplicate', list: { id: '7398' } })
    const row = rows()[0]!
    row.focus()
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    expect(view.emitted<[Event, { value: string }]>('row-action')[1]![1].value).toBe('view')
  })

  it('emits delete after the typed phrase and keeps the row until the app drops it', async () => {
    const view = render(ViewNetworkLists, { props: viewNetworkListsProps })
    await waitFor(() => expect(rows().length).toBe(10))
    await menuItem('Office egress', 'Delete')
    const confirm = await confirmDialog()
    await fireEvent.update(confirm.querySelector('input')!, 'Office egress')
    const submit = button(confirm, 'Delete network list')!
    await waitFor(() => expect(submit.hasAttribute('disabled')).toBe(false))
    await fireEvent.click(submit)
    expect(view.emitted<[Event, { id: string }]>('delete')[0]![1].id).toBe('7398')
    expect(rowOf('Office egress')).toBeDefined()
    await view.rerender({
      networkLists: sampleNetworkLists.filter((list) => list.name !== 'Office egress')
    })
    await waitFor(() => expect(rowOf('Office egress')).toBeUndefined())
  })
})

describe('view/view-network-lists detail', () => {
  it('shows the facts and every entry of the list', async () => {
    const list = sampleNetworkLists[2]!
    const view = render(NetworkListDetail, { props: { list } })
    expect(view.getByRole('heading', { level: 1 }).textContent).toContain('Allowed countries')
    expect(view.container.textContent).toContain('Countries list with 6 entries.')
    const table = view.getByRole('table', { name: 'Entries of the network list' })
    for (const entry of list.entries) expect(table.textContent).toContain(entry)
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('emits delete from the Danger zone after the typed phrase', async () => {
    const list = sampleNetworkLists[0]!
    const view = render(NetworkListDetail, { props: { list } })
    await fireEvent.click(view.getByRole('button', { name: 'Delete network list' }))
    const confirm = await confirmDialog()
    await fireEvent.update(confirm.querySelector('input')!, list.name)
    const submit = button(confirm, 'Delete network list')!
    await waitFor(() => expect(submit.hasAttribute('disabled')).toBe(false))
    await fireEvent.click(submit)
    expect(view.emitted<[Event, { id: string }]>('delete')[0]![1].id).toBe('7412')
  })

  it('replaces the body with a danger alert whose Try again emits retry', async () => {
    const view = render(NetworkListDetail, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('The API answered 503.')
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
    const variant = render(DetailError)
    expect(variant.container.textContent).toContain('Could not load the network list.')
  })
})

describe('view/view-network-lists refresh (A9-B07-5)', () => {
  it('keeps the rows on screen while a refresh runs', async () => {
    const view = render(ViewNetworkLists, { props: { networkLists: sampleNetworkLists } })
    await waitFor(() => expect(rows().length).toBeGreaterThan(0))
    const before = rows().length
    await view.rerender({ loading: true })
    expect(rows().length).toBe(before)
  })
})

describe('view/view-network-lists with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewNetworkLists)
    await waitFor(() => expect(view.container.textContent).toContain('No network lists yet'))
    expect(view.container.textContent).not.toContain('203.0.113')
  })

  it('says a left-out list was not found', () => {
    const view = render(NetworkListDetail)
    expect(view.container.textContent).toContain('Network list not found')
    expect(view.container.textContent).not.toContain('203.0.113')
  })
})
