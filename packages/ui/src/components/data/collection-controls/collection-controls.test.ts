import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import Default from '../../../../examples/collection-controls/default.vue'
import Disabled from '../../../../examples/collection-controls/disabled.vue'
import Loading from '../../../../examples/collection-controls/loading.vue'
import Menus from '../../../../examples/collection-controls/menus.vue'
import Server from '../../../../examples/collection-controls/server.vue'
import WithLeading from '../../../../examples/collection-controls/with-leading.vue'
import { en, provideLocale } from '../../../composables/use-locale'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import CollectionControls from './collection-controls.vue'

const properties = [
  { key: 'name', label: 'Name' },
  { key: 'owner', label: 'Owner' },
  { key: 'region', label: 'Region' }
]

const propertyFilterProps = (totalCount = 3) => ({
  query: {
    tokens: [{ propertyKey: 'owner', operator: '=' as const, value: 'Jane Doe' }],
    operation: 'and' as const
  },
  properties,
  totalCount,
  showOperations: true,
  freeText: true,
  'onUpdate:query': () => undefined
})

const preferencesProps = {
  preferences: {
    pageSize: 10,
    columns: [],
    wrapLines: false,
    striped: false,
    columnLines: false,
    density: 'comfortable' as const,
    columnWidths: {},
    resizableColumns: false,
    movableColumns: false,
    view: 'list' as const
  },
  columns: [{ id: 'name', label: 'Name', locked: true }],
  pageSizeOptions: [10, 25],
  'onUpdate:preferences': () => undefined
}

const mount = (props: Record<string, unknown> = {}) =>
  render(CollectionControls, {
    props: { propertyFilterProps: propertyFilterProps(), preferencesProps, ...props }
  })

const options = () =>
  Array.from(document.body.querySelectorAll<HTMLElement>('[role="option"]')).map(
    (option) => option.textContent ?? ''
  )

describe('CollectionControls', () => {
  it('shows a still trigger until the menus load, then the Columns menu and View settings', async () => {
    const view = mount({ preferencesType: 'menus' })
    expect(view.getAllByRole('button', { name: 'Columns' }).length).toBeGreaterThan(0)
    expect(view.getByRole('button', { name: 'View settings' })).toBeTruthy()
    await view.findByTestId('collection-controls__columns')
    expect(view.getByRole('button', { name: 'Columns' })).toBeTruthy()
    view.unmount()
  })

  it('renders the filter, Refresh, Download and the preferences with its own test ids', () => {
    const view = mount({ label: 'Filter connectors' })
    const root = view.getByTestId('collection-controls')
    expect(root.getAttribute('data-slot')).toBe('collection-controls')
    expect(root.getAttribute('data-download-scope')).toBe('filtered')
    expect(view.getByRole('combobox', { name: 'Filter connectors' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Refresh' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Download CSV' })).toBeTruthy()
    expect(view.getByTestId('collection-controls__preferences')).toBeTruthy()
    view.unmount()

    const custom = render(CollectionControls, {
      props: { propertyFilterProps: propertyFilterProps(), preferencesProps },
      attrs: { 'data-testid': 'connectors-controls', class: 'mb-(--spacing-md)' }
    })
    const own = custom.getByTestId('connectors-controls')
    expect(own.classList.contains('mb-(--spacing-md)')).toBe(true)
    expect(custom.getByTestId('connectors-controls__download')).toBeTruthy()
  })

  it('emits refresh and download with the click', async () => {
    const view = mount()
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    await fireEvent.click(view.getByRole('button', { name: 'Download CSV' }))
    expect((view.emitted('refresh') as unknown[][] | undefined)?.[0]?.[0]).toBeInstanceOf(
      MouseEvent
    )
    expect((view.emitted('download') as unknown[][] | undefined)?.[0]?.[0]).toBeInstanceOf(
      MouseEvent
    )
  })

  it('moves Tab from the filter to Refresh, Download and the preferences; Enter and Space activate', async () => {
    const user = userEvent.setup()
    const view = mount({
      propertyFilterProps: { ...propertyFilterProps(), query: { tokens: [], operation: 'and' } }
    })
    await view.findByTestId('collection-controls__preferences__trigger')
    view.getByRole('combobox').focus()
    await user.keyboard('{Escape}')
    await user.tab()
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Refresh')
    await user.keyboard('{Enter}')
    await user.tab()
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Download CSV')
    await user.keyboard(' ')
    await user.tab()
    expect(
      view.getByTestId('collection-controls__preferences').contains(document.activeElement)
    ).toBe(true)
    expect(view.emitted('refresh')).toHaveLength(1)
    expect(view.emitted('download')).toHaveLength(1)
  })

  it('spins Refresh while loading and keeps Download enabled', async () => {
    const view = mount({ loading: true })
    expect(view.getByTestId('collection-controls').hasAttribute('data-loading')).toBe(true)
    expect(view.getByRole('button', { name: 'Refresh' }).getAttribute('aria-busy')).toBe('true')
    await fireEvent.click(view.getByRole('button', { name: 'Download CSV' }))
    expect(view.emitted('download')).toHaveLength(1)
  })

  it('disables the filter, Download and the preferences while disabled; Refresh still fires', async () => {
    const view = mount({ disabled: true })
    expect(view.getByTestId('collection-controls').hasAttribute('data-disabled')).toBe(true)
    expect((view.getByRole('combobox') as HTMLInputElement).disabled).toBe(true)
    const download = view.getByRole('button', { name: 'Download CSV' })
    expect(download.getAttribute('aria-disabled')).toBe('true')
    expect(download.getAttribute('title')).toBe('Available once the list loads.')
    await fireEvent.click(download)
    expect(view.emitted('download')).toBeUndefined()
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted('refresh')).toHaveLength(1)
  })

  it('says why Download is off when nothing matches', async () => {
    const view = render(CollectionControls, {
      props: { propertyFilterProps: propertyFilterProps(0), preferencesProps }
    })
    const download = view.getByRole('button', { name: 'Download CSV' })
    expect(download.getAttribute('title')).toBe('Nothing to download.')
    await fireEvent.click(download)
    expect(view.emitted('download')).toBeUndefined()
  })

  it('reads the reason in the tooltip of a disabled Download, and the label once it is enabled', async () => {
    const user = userEvent.setup()
    const off = render(CollectionControls, {
      props: { propertyFilterProps: propertyFilterProps(0), preferencesProps }
    })
    await user.hover(off.getByRole('button', { name: 'Download CSV' }))
    await waitFor(() =>
      expect(document.body.querySelector('[role="tooltip"]')?.textContent).toContain(
        'Nothing to download.'
      )
    )
    off.unmount()

    const on = mount()
    await user.hover(on.getByRole('button', { name: 'Download CSV' }))
    await waitFor(() =>
      expect(document.body.querySelector('[role="tooltip"]')?.textContent).toContain('Download CSV')
    )
  })

  it('keeps Clear filters at zero matches unless the page draws its own no-match state', () => {
    const shown = render(CollectionControls, {
      props: { propertyFilterProps: propertyFilterProps(0), preferencesProps }
    })
    expect(shown.getByRole('button', { name: 'Clear filters' })).toBeTruthy()
    shown.unmount()

    const hidden = render(CollectionControls, {
      props: { propertyFilterProps: propertyFilterProps(0), preferencesProps, showClear: false }
    })
    expect(hidden.queryByRole('button', { name: 'Clear filters' })).toBeNull()
    hidden.unmount()

    const matching = mount({ showClear: false })
    expect(matching.getByRole('button', { name: 'Clear filters' })).toBeTruthy()
  })

  it('leaves Download out when showDownload is false', () => {
    const view = mount({ showDownload: false })
    expect(view.queryByRole('button', { name: 'Download CSV' })).toBeNull()
    expect(view.queryByTestId('collection-controls__download')).toBeNull()
    expect(view.getByRole('button', { name: 'Refresh' })).toBeTruthy()
  })

  it('renders the leading slot before the filter', () => {
    const view = render(CollectionControls, {
      props: { propertyFilterProps: propertyFilterProps(), preferencesProps },
      slots: { leading: '<button type="button">Saved view</button>' }
    })
    const lead = view.getByRole('button', { name: 'Saved view' })
    const filter = view.getByRole('combobox')
    expect(lead.compareDocumentPosition(filter) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('leads the row with a saved-view Select in the example', async () => {
    const view = render(WithLeading)
    await waitFor(() => expect(view.getAllByRole('row').length).toBeGreaterThan(1))
    expect(view.getByRole('combobox', { name: 'View' })).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Download CSV' })).toBeNull()
  })

  it('shows the reduced download of server mode: the page only, or none', async () => {
    const page = mount({ downloadScope: 'page' })
    expect(page.getByTestId('collection-controls').getAttribute('data-download-scope')).toBe('page')
    await fireEvent.click(page.getByRole('button', { name: 'Download this page as CSV' }))
    expect(page.emitted('download')).toHaveLength(1)
    page.unmount()

    const none = mount({ downloadScope: 'none' })
    const download = none.getByRole('button', { name: 'Download CSV' })
    expect(download.getAttribute('title')).toBe('This list cannot be downloaded.')
    await fireEvent.click(download)
    expect(none.emitted('download')).toBeUndefined()
  })

  it('keeps properties the source cannot filter out of the suggestions, names them and keeps the query', async () => {
    const view = mount({ filterableKeys: ['name'] })
    expect(view.getByTestId('collection-controls__note').textContent?.trim()).toBe(
      'Filtering by Owner and Region is not available for this list.'
    )
    const input = view.getByRole('combobox')
    await fireEvent.focus(input)
    await nextTick()
    expect(options()).toContain('Name')
    expect(options()).not.toContain('Owner')
    expect(view.getByTestId('collection-controls__filter__token').textContent).toContain('Jane Doe')
    expect(view.emitted('update:query')).toBeUndefined()
  })

  it('ties the note to the filter field with aria-describedby', () => {
    const view = mount({ filterableKeys: ['name'] })
    const note = view.getByTestId('collection-controls__note')
    expect(note.id).not.toBe('')
    expect(view.getByRole('combobox').getAttribute('aria-describedby')).toBe(note.id)
  })

  it('shows no note when every property filters', () => {
    const view = mount({ filterableKeys: ['name', 'owner', 'region'] })
    expect(view.queryByTestId('collection-controls__note')).toBeNull()
    expect(view.getByRole('combobox').getAttribute('aria-describedby')).toBeNull()
  })

  it('reads its strings from the active locale', () => {
    const view = render({
      components: { CollectionControls },
      setup() {
        provideLocale({ locale: 'pt-BR', catalogs: { en, ...LOCALES } })
        return { propertyFilterProps: propertyFilterProps(), preferencesProps }
      },
      template: `<CollectionControls :property-filter-props="propertyFilterProps" :preferences-props="preferencesProps" download-scope="page" :filterable-keys="['name']" />`
    })
    expect(view.getByRole('button', { name: 'Atualizar' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Baixar esta página como CSV' })).toBeTruthy()
    expect(view.getByTestId('collection-controls__note').textContent?.trim()).toBe(
      'Não é possível filtrar por Owner e Region nesta lista.'
    )
  })

  it('lays out under dir="rtl" with the same order', () => {
    const view = render({
      components: { CollectionControls },
      setup: () => ({ propertyFilterProps: propertyFilterProps(), preferencesProps }),
      template: `<div dir="rtl"><CollectionControls :property-filter-props="propertyFilterProps" :preferences-props="preferencesProps" /></div>`
    })
    const buttons = view.getAllByRole('button').map((b) => b.getAttribute('aria-label'))
    expect(buttons.indexOf('Refresh')).toBeLessThan(buttons.indexOf('Download CSV'))
  })

  it('works with useCollection in client and server mode', async () => {
    const client = render(Default)
    await waitFor(() => expect(client.getAllByRole('row').length).toBeGreaterThan(1))
    await fireEvent.click(client.getByRole('button', { name: 'Download CSV' }))
    client.unmount()

    const server = render(Server)
    await waitFor(() => expect(server.getAllByRole('row').length).toBeGreaterThan(1))
    expect(server.getByRole('button', { name: 'Download this page as CSV' })).toBeTruthy()
    expect(server.getByTestId('collection-controls__note').textContent).toContain('Owner')
  })

  it.each([
    ['Default', Default, false],
    ['Menus', Menus, true]
  ])('shows the preferences its name says in the %s example', async (_, example, menus) => {
    const view = render(example)
    await nextTick()
    expect(view.queryByTestId('collection-controls__preferences') === null).toBe(menus)
    expect(view.queryByRole('button', { name: 'View settings' }) !== null).toBe(menus)
  })

  it('spins Refresh and keeps Download enabled in the Loading example', () => {
    const view = render(Loading)
    expect(view.getByTestId('collection-controls').hasAttribute('data-loading')).toBe(true)
    expect(view.getByRole('button', { name: 'Refresh' }).getAttribute('aria-busy')).toBe('true')
    expect(
      view.getByRole('button', { name: 'Download CSV' }).getAttribute('aria-disabled')
    ).not.toBe('true')
  })

  it('turns the filter and Download off but keeps Refresh in the Disabled example', () => {
    const view = render(Disabled)
    expect(view.getByTestId('collection-controls').hasAttribute('data-disabled')).toBe(true)
    expect((view.getByRole('combobox') as HTMLInputElement).disabled).toBe(true)
    const download = view.getByRole('button', { name: 'Download CSV' })
    expect(download.getAttribute('title')).toBe('Available once the list loads.')
    expect(view.getByRole('button', { name: 'Refresh' }).getAttribute('aria-disabled')).not.toBe(
      'true'
    )
  })

  it('has no axe violations in every example', async () => {
    for (const example of [Default, Server, Loading, Disabled, WithLeading, Menus]) {
      const view = render(example)
      await nextTick()
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })

  it('hides Refresh with showRefresh false and renders the trailing slot before the preferences', () => {
    const view = render(CollectionControls, {
      props: { propertyFilterProps: propertyFilterProps(), preferencesProps, showRefresh: false },
      slots: { trailing: '<button type="button">Delete</button>' }
    })
    expect(view.queryByRole('button', { name: 'Refresh' })).toBeNull()
    const trailing = view.getByRole('button', { name: 'Delete' })
    const preferences = view.getByTestId('collection-controls__preferences')
    expect(
      trailing.compareDocumentPosition(preferences) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    view.unmount()
  })

  it('swaps the preferences dialog for the Columns menu and View settings with preferencesType menus', async () => {
    const updates: unknown[] = []
    const view = mount({
      preferencesType: 'menus',
      preferencesProps: {
        ...preferencesProps,
        preferences: { ...preferencesProps.preferences, columns: [{ id: 'owner', visible: true }] },
        columns: [
          { id: 'name', label: 'Name', locked: true },
          { id: 'owner', label: 'Owner' }
        ],
        'onUpdate:preferences': (value: unknown) => updates.push(value)
      }
    })
    expect(view.queryByTestId('collection-controls__preferences')).toBeNull()
    expect(await view.findByTestId('collection-controls__columns')).toBeTruthy()
    expect(await view.findByTestId('collection-controls__view-settings')).toBeTruthy()

    await userEvent.click(view.getByRole('button', { name: 'Columns' }))
    const owner = await waitFor(() => {
      const item = Array.from(
        document.body.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')
      ).find((node) => node.textContent?.includes('Owner'))
      if (!item) throw new Error('no Owner item')
      return item
    })
    await userEvent.click(owner)
    expect(updates.at(-1)).toEqual({ columns: [{ id: 'owner', visible: false }] })
    await userEvent.keyboard('{Escape}')

    await userEvent.click(view.getByRole('button', { name: 'View settings' }))
    const reset = await waitFor(() => {
      const button = Array.from(document.body.querySelectorAll<HTMLElement>('button')).find(
        (node) => node.textContent?.trim() === 'Reset columns'
      )
      if (!button) throw new Error('no Reset columns')
      return button
    })
    expect(document.body.textContent).not.toContain('Cards')
    await userEvent.click(reset)
    expect(updates.at(-1)).toEqual({ columns: undefined, columnWidths: undefined })
    view.unmount()
  })

  it('lists the Columns menu under the columnGroups headings, a column no group names in the last one, an empty group left out', async () => {
    const view = mount({
      preferencesType: 'menus',
      columnGroups: [
        { id: 'general', label: 'General', columns: ['name'] },
        { id: 'settings', label: 'Settings' },
        { id: 'activity', label: 'Activity', columns: ['missing'] }
      ],
      preferencesProps: {
        ...preferencesProps,
        preferences: { ...preferencesProps.preferences, columns: [{ id: 'owner', visible: true }] },
        columns: [
          { id: 'name', label: 'Name', locked: true },
          { id: 'owner', label: 'Owner' }
        ]
      }
    })
    await view.findByTestId('collection-controls__columns')
    await userEvent.click(view.getByRole('button', { name: 'Columns' }))
    const menu = await waitFor(() => {
      const node = document.body.querySelector<HTMLElement>('[role="menu"]')
      if (!node?.querySelector('[role="menuitemcheckbox"]')) throw new Error('no menu')
      return node
    })
    const groups = Array.from(
      menu.querySelectorAll<HTMLElement>('[role="group"][aria-labelledby]')
    ).map((group) => ({
      label: document.getElementById(group.getAttribute('aria-labelledby') ?? '')?.textContent,
      items: Array.from(group.querySelectorAll('[role="menuitemcheckbox"]')).map((item) =>
        item.textContent?.trim()
      )
    }))
    expect(groups).toEqual([
      { label: 'General', items: ['NameAlways shown'] },
      { label: 'Activity', items: ['Owner'] }
    ])
    expect(menu.textContent).not.toContain('Toggle columns')
    await userEvent.keyboard('{Escape}')
    view.unmount()
  })

  it('adds the View section to View settings with showView and hides Appearance in the cards view', async () => {
    const view = mount({
      preferencesType: 'menus',
      showView: true,
      preferencesProps: {
        ...preferencesProps,
        preferences: { ...preferencesProps.preferences, view: 'cards' as const }
      }
    })
    await view.findByTestId('collection-controls__view-settings')
    await userEvent.click(view.getByRole('button', { name: 'View settings' }))
    await waitFor(() => expect(document.body.textContent).toContain('Cards'))
    expect(document.body.textContent).not.toContain('Appearance')
    expect(document.body.textContent).toContain('Reset columns')
    view.unmount()
  })
})
