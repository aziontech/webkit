import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent as browserEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, reactive, ref } from 'vue'

import Default from '../../../../examples/data-grid/default.vue'
import EmptyExample from '../../../../examples/data-grid/empty.vue'
import Readonly from '../../../../examples/data-grid/readonly.vue'
import RowSelection from '../../../../examples/data-grid/row-selection.vue'
import { announced, clearAnnouncer } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { hostable } from '../../../test/hostable'
import { LOCALES } from '../../../test/locales'
import { pasteEvent } from '../../../test/paste-event'
import { describeGridPattern } from '../../../test/patterns'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import DataGridRoot from './data-grid.vue'
import type { DataGridColumn } from './types'

afterEach(() => clearAnnouncer())

const tabStops = (root: Element): number =>
  root.querySelectorAll('[role=gridcell][tabindex="0"], [role=columnheader][tabindex="0"]').length

const tap = (target: HTMLElement): void => {
  target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
  target.click()
}

const DataGrid = hostable(DataGridRoot)

type Row = { id: string; name: string; plan: string; seats: number | null; active: boolean }

const seed = (): Row[] => [
  { id: '1', name: 'Acme Inc.', plan: 'pro', seats: 12, active: true },
  { id: '2', name: 'Jane Doe', plan: 'free', seats: 1, active: false },
  { id: '3', name: 'Sam Lee', plan: 'free', seats: 2, active: true }
]

const columns: DataGridColumn[] = [
  { id: 'name', header: 'Name' },
  {
    id: 'plan',
    header: 'Plan',
    type: 'select',
    options: [
      { label: 'Free', value: 'free' },
      { label: 'Pro', value: 'pro' }
    ]
  },
  { id: 'seats', header: 'Seats', type: 'number', align: 'end' },
  { id: 'active', header: 'Active', type: 'boolean' },
  { id: 'id', header: 'ID', editable: false }
]

const mount = (extra: Record<string, unknown> = {}, dir = 'ltr', locale = 'en') => {
  const rows = ref<Row[]>(seed())
  const selection = ref<string[]>([])
  const events: Record<string, unknown[][]> = {}
  const record =
    (name: string) =>
    (...args: unknown[]) =>
      (events[name] ??= []).push(args)
  const view = render(
    defineComponent({
      setup: () => () => {
        const grid = h('div', { dir }, [
          h(
            DataGrid,
            {
              modelValue: rows.value,
              'onUpdate:modelValue': (next: Row[]) => (rows.value = next),
              selectedKeys: selection.value,
              'onUpdate:selectedKeys': (next: string[]) => (selection.value = next),
              columns,
              ariaLabel: 'Customers',
              onChange: record('change'),
              onRowAdd: record('row-add'),
              onRowRemove: record('row-remove'),
              onCopy: record('copy'),
              ...extra
            },
            {
              toolbar: ({
                add,
                remove
              }: {
                add: (event: Event) => void
                remove: (event: Event) => void
              }) => [
                h('button', { type: 'button', onClick: add }, 'Add row'),
                h('button', { type: 'button', onClick: remove }, 'Delete rows')
              ]
            }
          )
        ])
        return locale === 'en'
          ? grid
          : h(ConfigProvider, { locale, catalogs: LOCALES }, { default: () => grid })
      }
    })
  )
  const cell = (row: number, id: string): HTMLElement =>
    view.getByTestId(`data-grid__cell-${row}-${id}`)
  return { view, rows, selection, events, cell }
}

const paste = (target: HTMLElement, text: string): ClipboardEvent => {
  const clipboardData = new DataTransfer()
  clipboardData.setData('text/plain', text)
  const event = pasteEvent(clipboardData)
  target.dispatchEvent(event)
  return event
}

describe('DataGrid', () => {
  it('renders the grid pattern with a roving tab stop and the derived test id', async () => {
    const { view, cell } = mount()
    expect(view.getByTestId('data-grid')).toBeTruthy()
    const grid = view.getByRole('grid', { name: 'Customers' })
    expect(grid.getAttribute('aria-rowcount')).toBe('4')
    expect(grid.getAttribute('aria-colcount')).toBe('5')
    expect(view.getAllByRole('columnheader')).toHaveLength(5)
    expect(view.getAllByRole('row')[1]?.getAttribute('aria-rowindex')).toBe('2')
    expect(cell(0, 'name').getAttribute('tabindex')).toBe('0')
    expect(cell(0, 'plan').getAttribute('tabindex')).toBe('-1')
    expect(cell(1, 'seats').getAttribute('aria-colindex')).toBe('3')
    expect(grid.getAttribute('aria-multiselectable')).toBe('true')
    expect(cell(1, 'seats').getAttribute('aria-selected')).toBe('false')
    expect(cell(0, 'name').getAttribute('aria-selected')).toBe('false')
    expect(cell(0, 'name').hasAttribute('data-selected')).toBe(false)
    expect(cell(0, 'id').getAttribute('aria-readonly')).toBe('true')
    expect(cell(0, 'plan').textContent).toContain('Pro')
    expect(cell(1, 'active').textContent).toContain('No')
    await expectNoA11yViolations(view.container)
  })

  it('lets a consumer data-testid win and forwards aria-labelledby to the grid', () => {
    const view = render(
      defineComponent({
        setup: () => () => [
          h('h2', { id: 'title' }, 'Invoices'),
          h(DataGrid, {
            columns,
            modelValue: seed(),
            'data-testid': 'grid',
            'aria-labelledby': 'title',
            'aria-describedby': 'title'
          })
        ]
      })
    )
    expect(view.getByTestId('grid').hasAttribute('aria-labelledby')).toBe(false)
    expect(view.getByTestId('grid__grid').getAttribute('aria-describedby')).toBe('title')
    expect(view.getByRole('grid', { name: 'Invoices' })).toBe(view.getByTestId('grid__grid'))
  })

  it('moves the cursor with the arrows, Home and End, into the header, and Tab leaves the grid', async () => {
    const { view, cell } = mount()
    cell(0, 'name').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(cell(0, 'plan'))
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(cell(1, 'plan'))
    expect(cell(1, 'plan').getAttribute('tabindex')).toBe('0')
    expect(cell(0, 'name').getAttribute('tabindex')).toBe('-1')
    await userEvent.keyboard('{End}')
    expect(document.activeElement).toBe(cell(1, 'id'))
    await userEvent.keyboard('{Control>}{Home}{/Control}')
    expect(document.activeElement).toBe(view.getByTestId('data-grid__head-name'))
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(cell(0, 'name'))
    await userEvent.keyboard('{ArrowUp}')
    const head = view.getByTestId('data-grid__head-name')
    expect(document.activeElement).toBe(head)
    expect(head.getAttribute('tabindex')).toBe('0')
    expect(cell(0, 'name').getAttribute('tabindex')).toBe('-1')
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(cell(0, 'name'))
    const grid = view.getByRole('grid')
    expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1)
    await userEvent.tab()
    expect(grid.contains(document.activeElement)).toBe(false)
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(cell(0, 'name'))
    await userEvent.tab({ shift: true })
    expect(grid.contains(document.activeElement)).toBe(false)
  })

  it('moves a page with PageUp and PageDown and never moves down on PageUp from the header', async () => {
    const { view, cell } = mount()
    cell(2, 'plan').focus()
    await userEvent.keyboard('{PageUp}')
    expect(document.activeElement).toBe(cell(0, 'plan'))
    await userEvent.keyboard('{ArrowUp}')
    const head = view.getByTestId('data-grid__head-plan')
    expect(document.activeElement).toBe(head)
    await userEvent.keyboard('{PageUp}')
    expect(document.activeElement).toBe(head)
    await userEvent.keyboard('{PageDown}')
    expect(document.activeElement).toBe(cell(2, 'plan'))
  })

  it('renders the Empty example: the header stays and the empty state sits outside the rows', async () => {
    const view = render(EmptyExample)
    const grid = view.getByRole('grid', { name: 'Customers' })
    expect(view.getAllByRole('columnheader')).toHaveLength(3)
    expect(grid.getAttribute('aria-rowcount')).toBe('1')
    expect(await view.findByText('No rows yet')).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })

  it('draws the empty slot in place of the empty state, and announces when the last row goes', async () => {
    const custom = render(DataGrid, {
      props: { columns, modelValue: [], ariaLabel: 'Empty' },
      slots: { empty: () => h('p', 'Import a CSV to start.') }
    })
    expect((await custom.findByTestId('data-grid__state__empty')).textContent).toBe(
      'Import a CSV to start.'
    )
    custom.unmount()
    const rows = ref<Row[]>(seed().slice(0, 1))
    const view = render({
      render: () =>
        h(DataGrid, {
          columns,
          modelValue: rows.value,
          ariaLabel: 'Customers'
        })
    })
    expect(view.queryByTestId('data-grid__state')).toBeNull()
    rows.value = []
    await waitFor(() => expect(announced()).toBe('No rows yet'))
    expect((await view.findByTestId('data-grid__state')).dataset.type).toBe('empty')
  })

  it('reaches a resize handle with Enter on its header and returns with Escape', async () => {
    const { view } = mount()
    const head = view.getByTestId('data-grid__head-seats')
    const handle = view.getByTestId('data-grid__resize-seats')
    expect(handle.getAttribute('tabindex')).toBe('-1')
    head.focus()
    await userEvent.keyboard('{Enter}')
    expect(document.activeElement).toBe(handle)
    await userEvent.keyboard('{ArrowRight}{Escape}')
    expect(handle.getAttribute('aria-valuenow')).toBe('176')
    await waitFor(() => expect(document.activeElement).toBe(head))
  })

  it('follows the reading direction under rtl', async () => {
    const { cell } = mount({}, 'rtl')
    cell(0, 'name').focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(cell(0, 'plan'))
  })

  it('edits a text cell with Enter, commits with Enter and moves down', async () => {
    const { view, rows, events, cell } = mount()
    cell(0, 'name').focus()
    await userEvent.keyboard('{Enter}')
    const editor = await view.findByTestId('data-grid__editor')
    expect(document.activeElement).toBe(editor)
    await userEvent.clear(editor)
    await userEvent.type(editor, 'Acme Corp{Enter}')
    expect(rows.value[0]?.name).toBe('Acme Corp')
    const [event, edit] = events['change']?.at(-1) ?? []
    expect(event).toBeInstanceOf(Event)
    expect(edit).toMatchObject({ columnId: 'name', value: 'Acme Corp', previous: 'Acme Inc.' })
    await waitFor(() => expect(document.activeElement).toBe(cell(1, 'name')))
  })

  it('starts editing on a typed character, parses numbers and cancels with Escape', async () => {
    const { view, rows, cell } = mount()
    cell(1, 'seats').focus()
    await userEvent.keyboard('7')
    const editor = (await view.findByTestId('data-grid__editor')) as HTMLInputElement
    expect(editor.value).toBe('7')
    await userEvent.keyboard('{Tab}')
    expect(rows.value[1]?.seats).toBe(7)
    await waitFor(() => expect(document.activeElement).toBe(cell(1, 'active')))
    cell(1, 'id').focus()
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{Enter}')
    const wrap = (await view.findByTestId('data-grid__editor')) as HTMLInputElement
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    expect(wrap.isConnected).toBe(false)
    await waitFor(() => expect(document.activeElement).toBe(cell(1, 'plan')))
    cell(0, 'name').focus()
    await userEvent.keyboard('X{Escape}')
    expect(rows.value[0]?.name).toBe('Acme Inc.')
    expect(view.queryByTestId('data-grid__editor')).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(cell(0, 'name')))
  })

  it('edits a select cell, toggles a boolean with Space and clears with Delete', async () => {
    const { view, rows, cell } = mount()
    cell(0, 'plan').focus()
    await userEvent.keyboard('{Enter}')
    const select = (await view.findByTestId('data-grid__editor')) as HTMLSelectElement
    await userEvent.selectOptions(select, 'free')
    expect(rows.value[0]?.plan).toBe('pro')
    expect(view.getByTestId('data-grid__editor')).toBe(select)
    select.focus()
    await userEvent.keyboard('{Enter}')
    expect(rows.value[0]?.plan).toBe('free')
    cell(1, 'active').focus()
    await userEvent.keyboard(' ')
    expect(rows.value[1]?.active).toBe(true)
    cell(2, 'seats').focus()
    await userEvent.keyboard('{Delete}')
    expect(rows.value[2]?.seats).toBeNull()
  })

  it('opens no editor and writes nothing while readonly or on a read-only column', async () => {
    const { view, rows, events, cell } = mount({ readonly: true })
    expect(view.getByRole('grid').getAttribute('aria-readonly')).toBe('true')
    cell(0, 'name').focus()
    await userEvent.keyboard('{Enter}x{Delete}')
    cell(1, 'active').focus()
    await userEvent.keyboard(' ')
    expect(view.queryByTestId('data-grid__editor')).toBeNull()
    expect(rows.value).toEqual(seed())
    expect(events['change']).toBeUndefined()
    view.unmount()
    const editable = mount()
    editable.cell(0, 'id').focus()
    await userEvent.keyboard('{Enter}')
    expect(editable.view.queryByTestId('data-grid__editor')).toBeNull()
  })

  it('keeps an invalid number in its editor with a message and commits nothing', async () => {
    const { view, rows, events, cell } = mount()
    cell(0, 'seats').focus()
    await userEvent.keyboard('{Enter}')
    const editor = (await view.findByTestId('data-grid__editor')) as HTMLInputElement
    await userEvent.clear(editor)
    await userEvent.type(editor, 'twelve{Enter}')
    expect(rows.value[0]?.seats).toBe(12)
    expect(events['change']).toBeUndefined()
    expect(editor.isConnected).toBe(true)
    expect(editor.getAttribute('aria-invalid')).toBe('true')
    expect(cell(0, 'seats').hasAttribute('data-invalid')).toBe(true)
    const message = view.getByTestId('data-grid__error')
    expect(message.textContent).toBe('Enter a number')
    expect(editor.getAttribute('aria-describedby')).toBe(message.id)
    await userEvent.clear(editor)
    await userEvent.type(editor, '14{Enter}')
    expect(rows.value[0]?.seats).toBe(14)
    expect(view.queryByTestId('data-grid__error')).toBeNull()
  })

  it.each(['Control', 'Meta'])(
    'copies the range through the native copy event on a real %s+C key press',
    async (modifier) => {
      const { events, cell } = mount()
      cell(1, 'name').focus()
      await browserEvent.keyboard('{Shift>}{ArrowRight}{/Shift}')
      await browserEvent.keyboard(`{${modifier}>}c{/${modifier}}`)
      await waitFor(() => expect(events['copy']).toHaveLength(1))
      const [event, text] = events['copy']?.at(-1) ?? []
      expect(event).toBeInstanceOf(ClipboardEvent)
      expect(text).toBe('Jane Doe\tfree')
    }
  )

  it('quotes a copied cell holding a tab, a line break or a quote, so it pastes back as one cell', async () => {
    const { view, rows, events, cell } = mount()
    rows.value = [
      { ...seed()[0]!, name: 'Acme\t"Inc."' },
      { ...seed()[1]!, name: 'Jane\nDoe' },
      seed()[2]!
    ]
    await waitFor(() => expect(cell(0, 'name').textContent).toContain('Acme'))
    cell(0, 'name').focus()
    await browserEvent.keyboard('{Shift>}{ArrowDown}{ArrowRight}{/Shift}')
    const copy = new ClipboardEvent('copy', {
      bubbles: true,
      cancelable: true,
      clipboardData: new DataTransfer()
    })
    view.getByTestId('data-grid__cell-0-name').dispatchEvent(copy)
    expect(copy.defaultPrevented).toBe(true)
    const text = copy.clipboardData?.getData('text/plain') ?? ''
    expect(text).toBe('"Acme\t""Inc."""\tpro\n"Jane\nDoe"\tfree')
    expect(events['copy']?.at(-1)?.[1]).toBe(text)
    cell(2, 'name').focus()
    paste(cell(2, 'name'), text)
    expect(rows.value[2]).toMatchObject({ name: 'Acme\t"Inc."', plan: 'pro' })
    expect(rows.value[3]).toBeUndefined()
  })

  it('selects a range with Shift and copies it as tab-separated text', async () => {
    const { view, events, cell } = mount()
    cell(0, 'name').focus()
    await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowRight}{/Shift}')
    expect(cell(1, 'plan').getAttribute('aria-selected')).toBe('true')
    expect(cell(0, 'plan').getAttribute('aria-selected')).toBe('true')
    expect(cell(2, 'name').getAttribute('aria-selected')).toBe('false')
    const copy = new ClipboardEvent('copy', {
      bubbles: true,
      cancelable: true,
      clipboardData: new DataTransfer()
    })
    view.getByTestId('data-grid__cell-1-plan').dispatchEvent(copy)
    const [event, text] = events['copy']?.at(-1) ?? []
    expect(event).toBeInstanceOf(ClipboardEvent)
    expect(text).toBe('Acme Inc.\tpro\nJane Doe\tfree')
    expect(copy.clipboardData?.getData('text/plain')).toBe(text)
  })

  it('pastes a tab-separated block from the cursor in one write with a change per cell', async () => {
    const { view, rows, events, cell } = mount()
    const updates: Row[][] = []
    const watched = render(DataGrid, {
      props: {
        columns,
        modelValue: seed(),
        ariaLabel: 'Watched',
        'data-testid': 'watched',
        'onUpdate:modelValue': (next: Row[]) => updates.push(next)
      }
    })
    const before = seed()
    const target = watched.getByTestId('watched__cell-1-name')
    target.focus()
    const event = paste(target, 'Alex Morgan\tpro\r\nJohn Smith\tBusiness\r\n')
    expect(event.defaultPrevented).toBe(true)
    expect(updates).toHaveLength(1)
    expect(updates[0]?.[0]).toEqual(before[0])
    expect(updates[0]?.[1]).toMatchObject({ name: 'Alex Morgan', plan: 'pro' })
    expect(updates[0]?.[2]).toMatchObject({ name: 'John Smith', plan: 'free' })
    watched.unmount()

    cell(0, 'name').focus()
    paste(cell(0, 'name'), 'Alex Morgan\tpro\nJohn Smith\tfree\n')
    expect(rows.value[0]).toMatchObject({ name: 'Alex Morgan', plan: 'pro' })
    expect(rows.value[1]).toMatchObject({ name: 'John Smith', plan: 'free' })
    expect(rows.value[2]).toEqual(seed()[2])
    const changes = events['change'] ?? []
    expect(changes).toHaveLength(2)
    expect(changes[0]?.[0]).toBeInstanceOf(ClipboardEvent)
    expect(changes[0]?.[1]).toMatchObject({
      columnId: 'name',
      value: 'Alex Morgan',
      previous: 'Acme Inc.',
      row: rows.value[0]
    })
    expect(changes[1]?.[1]).toMatchObject({
      columnId: 'name',
      value: 'John Smith',
      previous: 'Jane Doe'
    })
    await waitFor(() => expect(cell(1, 'plan').getAttribute('aria-selected')).toBe('true'))
    expect(cell(2, 'name').getAttribute('aria-selected')).toBe('false')
    await waitFor(() => expect(announced().trim()).toBe('Pasted 4 cells'))
    await expectNoA11yViolations(view.container)
  })

  it('anchors at the top-left of the range and clips the block at the last row and column', async () => {
    const { rows, cell } = mount()
    cell(2, 'active').focus()
    await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}')
    paste(cell(1, 'active'), 'yes\tX9\tspill\nno\tX8\tspill\nyes\tX7\tspill')
    expect(rows.value[1]).toMatchObject({ active: true, id: '2' })
    expect(rows.value[2]).toMatchObject({ active: false, id: '3' })
    expect(rows.value).toHaveLength(3)
    await waitFor(() => expect(cell(2, 'id').getAttribute('aria-selected')).toBe('true'))
    expect(cell(1, 'active').getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(cell(1, 'active'))
    await waitFor(() => expect(announced().trim()).toBe('Pasted 2 cells, 2 skipped'))
  })

  it('fills every cell of a selected range with a single value', async () => {
    const { rows, events, cell } = mount()
    cell(0, 'seats').focus()
    await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowDown}{/Shift}')
    paste(cell(2, 'seats'), '5\n')
    expect(rows.value.map((row) => row.seats)).toEqual([5, 5, 5])
    expect(events['change']).toHaveLength(3)
  })

  it('coerces values by column type and skips what does not fit', async () => {
    const { rows, cell } = mount()
    cell(0, 'name').focus()
    paste(cell(0, 'name'), '"Acme ""West""\tInc."\tFREE\t1,234\tYES\t99\n\tgold\t\t0\t')
    expect(rows.value[0]).toMatchObject({
      name: 'Acme "West"\tInc.',
      plan: 'free',
      seats: 12,
      active: true,
      id: '1'
    })
    expect(rows.value[1]).toMatchObject({ name: '', plan: 'free', seats: null, active: false })
    await waitFor(() => expect(announced().trim()).toBe('Pasted 6 cells, 4 skipped'))
  })

  it('announces one skipped cell in the singular of the locale', async () => {
    const { cell } = mount({}, 'ltr', 'pt-BR')
    cell(0, 'name').focus()
    paste(cell(0, 'name'), 'Acme\tgold\t1,5')
    await waitFor(() => expect(announced().trim()).toBe('2 células coladas, 1 ignorada'))
  })

  it('takes a decimal comma typed with Enter or blur, and pasted', async () => {
    const { view, rows, cell } = mount({}, 'ltr', 'pt-BR')
    cell(0, 'seats').focus()
    await userEvent.keyboard('{Enter}')
    const editor = (await view.findByTestId('data-grid__editor')) as HTMLInputElement
    await userEvent.clear(editor)
    await userEvent.type(editor, '1,5{Enter}')
    expect(rows.value[0]?.seats).toBe(1.5)
    await userEvent.keyboard('{Enter}')
    const next = (await view.findByTestId('data-grid__editor')) as HTMLInputElement
    await userEvent.clear(next)
    await userEvent.type(next, '-2,25')
    await userEvent.tab()
    expect(rows.value[1]?.seats).toBe(-2.25)
    cell(2, 'seats').focus()
    paste(cell(2, 'seats'), '1,234')
    expect(rows.value[2]?.seats).toBe(1.234)
  })

  it('writes a decimal comma on blur', async () => {
    const { view, rows, cell } = mount()
    cell(0, 'seats').focus()
    await userEvent.keyboard('{Enter}')
    const editor = (await view.findByTestId('data-grid__editor')) as HTMLInputElement
    await userEvent.clear(editor)
    await userEvent.type(editor, '1,5')
    editor.blur()
    await waitFor(() => expect(rows.value[0]?.seats).toBe(1.5))
  })

  it('pastes nothing while readonly and announces it', async () => {
    const { rows, events, cell } = mount({ readonly: true })
    cell(0, 'name').focus()
    paste(cell(0, 'name'), 'Alex Morgan')
    expect(rows.value).toEqual(seed())
    expect(events['change']).toBeUndefined()
    await waitFor(() => expect(announced().trim()).toBe('Read-only, nothing pasted'))
  })

  it('leaves a paste into an open editor to the editor', async () => {
    const { view, rows, events, cell } = mount()
    cell(0, 'name').focus()
    await userEvent.keyboard('{Enter}')
    const editor = await view.findByTestId('data-grid__editor')
    const event = paste(editor, 'Alex\tMorgan')
    expect(event.defaultPrevented).toBe(false)
    expect(rows.value).toEqual(seed())
    expect(events['change']).toBeUndefined()
  })

  it('selects rows with the checkbox column, Space and Select all', async () => {
    const { view, selection } = mount({ selectable: true })
    expect(
      within(view.getByTestId('data-grid__select-1')).getByRole('checkbox')
    ).toHaveAccessibleName('Select row Jane Doe')
    view.getByTestId('data-grid__select-0').focus()
    await userEvent.keyboard(' ')
    expect(selection.value).toEqual(['1'])
    expect(view.getAllByRole('row')[1]?.getAttribute('aria-selected')).toBe('true')
    await userEvent.click(within(view.getByTestId('data-grid__select-all')).getByRole('checkbox'))
    expect(selection.value).toEqual(['1', '2', '3'])
    await expectNoA11yViolations(view.container)
  })

  it('emits row-add and row-remove with the selected rows from the toolbar', async () => {
    const { view, events } = mount({ selectable: true })
    await userEvent.click(view.getByRole('button', { name: 'Delete rows' }))
    expect(events['row-remove']).toBeUndefined()
    await userEvent.click(view.getByRole('button', { name: 'Add row' }))
    expect(events['row-add']?.[0]?.[0]).toBeInstanceOf(Event)
    view.getByTestId('data-grid__select-1').focus()
    await userEvent.keyboard(' ')
    await userEvent.click(view.getByRole('button', { name: 'Delete rows' }))
    const [event, removed] = events['row-remove']?.[0] ?? []
    expect(event).toBeInstanceOf(Event)
    expect(removed).toEqual([seed()[1]])
  })

  it('resizes a column from its separator with the keyboard', async () => {
    const { view } = mount()
    const handle = view.getByTestId('data-grid__resize-name')
    expect(handle.getAttribute('role')).toBe('separator')
    expect(handle).toHaveAccessibleName('Resize Name')
    expect(handle.getAttribute('aria-valuenow')).toBe('160')
    expect(handle.getAttribute('aria-valuemax')).toBe('960')
    handle.focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(handle.getAttribute('aria-valuenow')).toBe('192')
    await userEvent.keyboard('{ArrowLeft}')
    expect(handle.getAttribute('aria-valuenow')).toBe('176')
  })

  it('ends a column drag when the browser cancels the pointer', async () => {
    const { view } = mount()
    const handle = view.getByTestId('data-grid__resize-name')
    const point = (type: string, clientX: number): PointerEvent =>
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, clientX })
    handle.dispatchEvent(point('pointerdown', 100))
    window.dispatchEvent(point('pointermove', 120))
    await nextTick()
    expect(handle).toHaveAttribute('aria-valuenow', '180')
    window.dispatchEvent(point('pointercancel', 120))
    window.dispatchEvent(point('pointermove', 200))
    await nextTick()
    expect(handle).toHaveAttribute('aria-valuenow', '180')
  })

  it('stops every column drag when two fingers held one handle', async () => {
    const { view } = mount()
    const handle = view.getByTestId('data-grid__resize-name')
    const point = (type: string, pointerId: number, clientX: number): PointerEvent =>
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId, clientX })
    handle.dispatchEvent(point('pointerdown', 1, 100))
    handle.dispatchEvent(point('pointerdown', 2, 100))
    window.dispatchEvent(point('pointerup', 1, 100))
    window.dispatchEvent(point('pointerup', 2, 100))
    window.dispatchEvent(point('pointermove', 1, 200))
    window.dispatchEvent(point('pointermove', 2, 200))
    await nextTick()
    expect(handle).toHaveAttribute('aria-valuenow', '160')
  })

  it('pins the first column and shows the empty state with no rows', async () => {
    const { cell } = mount({ frozenFirstColumn: true })
    expect(cell(0, 'name').getAttribute('data-frozen')).toBe('start')
    expect(cell(0, 'plan').hasAttribute('data-frozen')).toBe(false)
    const empty = render(DataGrid, { props: { columns, modelValue: [], ariaLabel: 'Empty' } })
    const state = await empty.findByTestId('data-grid__state__empty')
    await waitFor(() => expect(state.textContent).toContain('No rows yet'))
    expect(state.querySelector('.az-table')).not.toBeNull()
    const grid = within(empty.container as HTMLElement).getByRole('grid')
    expect(grid.getAttribute('aria-rowcount')).toBe('1')
    expect(within(grid).getAllByRole('row')).toHaveLength(1)
    await expectNoA11yViolations(empty.container)
  })

  it('keeps exactly one tab stop when the active row is removed, and on a grid that starts empty', async () => {
    const { view, rows, cell } = mount()
    cell(0, 'name').focus()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(cell(2, 'name').getAttribute('tabindex')).toBe('0')
    await userEvent.keyboard('{Enter}')
    expect(view.getByTestId('data-grid__editor')).toBeTruthy()
    rows.value = seed().slice(0, 2)
    await waitFor(() => expect(tabStops(view.container)).toBe(1))
    expect(cell(1, 'name').getAttribute('tabindex')).toBe('0')
    expect(view.queryByTestId('data-grid__editor')).toBeNull()
    rows.value = []
    await waitFor(() => expect(tabStops(view.container)).toBe(1))
    view.unmount()

    const late = ref<Row[]>([])
    const empty = render(
      defineComponent({
        setup: () => () => h(DataGrid, { columns, modelValue: late.value, ariaLabel: 'Late' })
      })
    )
    expect(tabStops(empty.container)).toBe(1)
    late.value = seed()
    await waitFor(() => expect(empty.getAllByRole('row')).toHaveLength(4))
    expect(tabStops(empty.container)).toBe(1)
  })

  it('commits on blur and leaves focus on the control the person moved to', async () => {
    const { view, rows, cell } = mount()
    const outside = view.getByRole('button', { name: 'Add row' })
    cell(0, 'name').focus()
    await userEvent.keyboard('{Enter}')
    const editor = await view.findByTestId('data-grid__editor')
    await userEvent.clear(editor)
    await userEvent.type(editor, 'Acme Corp')
    outside.focus()
    expect(rows.value[0]?.name).toBe('Acme Corp')
    await nextTick()
    await nextTick()
    expect(view.queryByTestId('data-grid__editor')).toBeNull()
    expect(document.activeElement).toBe(outside)
  })

  it('keeps an open edit and the cursor on their record when the rows above it change', async () => {
    const { view, rows, cell } = mount()
    cell(2, 'name').focus()
    await userEvent.keyboard('{Enter}')
    const editor = await view.findByTestId('data-grid__editor')
    await userEvent.clear(editor)
    await userEvent.type(editor, 'Sam Lee Jr.')
    rows.value = [...seed().slice(1), { ...seed()[0]!, id: '4', name: 'Priya Patel' }]
    await nextTick()
    expect(cell(1, 'name').contains(view.getByTestId('data-grid__editor'))).toBe(true)
    expect(document.activeElement).toBe(editor)
    await userEvent.keyboard('{Enter}')
    expect(rows.value.map((row) => row.name)).toEqual(['Jane Doe', 'Sam Lee Jr.', 'Priya Patel'])
    await waitFor(() => expect(document.activeElement).toBe(cell(2, 'name')))
    rows.value = rows.value.slice(1)
    await waitFor(() => expect(cell(1, 'name').getAttribute('tabindex')).toBe('0'))
  })

  it('never writes an open edit to another record when the rows reorder or its record goes', async () => {
    const { view, rows, cell } = mount()
    cell(0, 'name').focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.type(await view.findByTestId('data-grid__editor'), ' West')
    rows.value = [...seed()].reverse()
    await nextTick()
    view.queryByTestId('data-grid__editor')?.blur()
    await nextTick()
    expect(rows.value.slice(0, 2)).toEqual([seed()[2], seed()[1]])
    expect(rows.value[2]?.name).toMatch(/West$/)
    const before = rows.value.slice(1)
    cell(0, 'name').focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.type(await view.findByTestId('data-grid__editor'), ' East')
    rows.value = before
    await nextTick()
    expect(view.queryByTestId('data-grid__editor')).toBeNull()
    expect(rows.value).toEqual(before)
  })

  it.each(['', 'gold'])('leaves a select cell holding "%s" on Enter and Tab', async (plan) => {
    const { view, rows, events, cell } = mount()
    rows.value = seed().map((row) => ({ ...row, plan }))
    await nextTick()
    cell(0, 'plan').focus()
    await userEvent.keyboard('{Enter}')
    await view.findByTestId('data-grid__editor')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(document.activeElement).toBe(cell(1, 'plan')))
    await userEvent.keyboard('{Enter}')
    await view.findByTestId('data-grid__editor')
    await userEvent.keyboard('{Tab}')
    await waitFor(() => expect(document.activeElement).toBe(cell(1, 'seats')))
    expect(view.queryByTestId('data-grid__editor')).toBeNull()
    expect(events['change']).toBeUndefined()
  })

  it('leaves Enter and Escape to an input method that is composing', async () => {
    const { view, events, cell } = mount()
    cell(0, 'name').focus()
    await userEvent.keyboard('{Enter}')
    const editor = await view.findByTestId('data-grid__editor')
    for (const key of ['Enter', 'Escape']) {
      const event = new KeyboardEvent('keydown', {
        key,
        isComposing: true,
        bubbles: true,
        cancelable: true
      })
      editor.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
    }
    await nextTick()
    expect(view.getByTestId('data-grid__editor')).toBe(editor)
    expect(events['change']).toBeUndefined()
  })

  it('toggles a row checkbox once per tap and once per mouse click', async () => {
    const { view, selection } = mount({ selectable: true })
    const box = within(view.getByTestId('data-grid__select-0')).getByRole('checkbox')
    tap(box)
    await nextTick()
    expect(selection.value).toEqual(['1'])
    tap(box)
    await nextTick()
    expect(selection.value).toEqual([])
    await userEvent.dblClick(box)
    expect(selection.value).toEqual([])
  })

  it('edits on the second tap, and a touch that scrolls edits nothing', async () => {
    const { view, rows, cell } = mount()
    tap(cell(1, 'active'))
    await nextTick()
    expect(rows.value[1]?.active).toBe(false)
    cell(1, 'active').dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })
    )
    await nextTick()
    expect(rows.value[1]?.active).toBe(false)
    tap(cell(1, 'active'))
    await fireEvent.dblClick(cell(1, 'active'))
    expect(rows.value[1]?.active).toBe(true)
    tap(cell(1, 'name'))
    await nextTick()
    expect(view.queryByTestId('data-grid__editor')).toBeNull()
    tap(cell(1, 'name'))
    const editor = await view.findByTestId('data-grid__editor')
    await waitFor(() => expect(document.activeElement).toBe(editor))
  })

  it('only moves the cursor on the first tap, on the first cell too', async () => {
    const { view, cell } = mount()
    tap(cell(0, 'name'))
    await nextTick()
    expect(view.queryByTestId('data-grid__editor')).toBeNull()
    expect(document.activeElement).toBe(cell(0, 'name'))
    tap(cell(0, 'name'))
    await view.findByTestId('data-grid__editor')
  })

  it('keeps the draft when a word in the open editor is double-clicked', async () => {
    const { view, cell } = mount()
    await userEvent.dblClick(cell(0, 'name'))
    const editor = (await view.findByTestId('data-grid__editor')) as HTMLInputElement
    await userEvent.clear(editor)
    await userEvent.type(editor, 'Acme Corp')
    await userEvent.dblClick(editor)
    expect(editor.value).toBe('Acme Corp')
  })

  it('keeps one tab stop when the active column goes away and on Ctrl+A with no rows', async () => {
    const extra = reactive<Record<string, unknown>>({ selectable: true })
    const { view, rows, cell } = mount(extra)
    cell(1, 'id').focus()
    await userEvent.keyboard('{ArrowLeft}{ArrowRight}')
    extra['selectable'] = false
    await waitFor(() => expect(view.queryByTestId('data-grid__select-0')).toBeNull())
    expect(cell(1, 'id').getAttribute('tabindex')).toBe('0')
    extra['columns'] = columns.slice(0, -1)
    await waitFor(() => expect(view.getAllByRole('columnheader')).toHaveLength(4))
    expect(cell(1, 'active').getAttribute('tabindex')).toBe('0')
    expect(tabStops(view.container)).toBe(1)
    rows.value = []
    await nextTick()
    view.getByTestId('data-grid__head-name').focus()
    await userEvent.keyboard('{Control>}a{/Control}')
    expect(tabStops(view.container)).toBe(1)
  })

  it('renders the documented examples', async () => {
    for (const Example of [Default, RowSelection, Readonly]) {
      const view = render(Example)
      expect(view.getByRole('grid')).toBeTruthy()
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
    const readonly = render(Readonly)
    const first = readonly.getAllByRole('gridcell')[0] as HTMLElement
    await fireEvent.dblClick(first)
    expect(readonly.queryByTestId('data-grid__editor')).toBeNull()
  })

  it('asks before the row-selection example deletes rows, and names the count', async () => {
    const view = render(RowSelection)
    const checkboxes = view.getAllByRole('checkbox', { name: /Select row/ })
    await userEvent.click(checkboxes[0] as HTMLElement)
    await userEvent.click(checkboxes[1] as HTMLElement)
    await userEvent.click(view.getByRole('button', { name: 'Delete 2 rows' }))
    expect(view.getAllByRole('row')).toHaveLength(4)
    const dialog = await within(document.body).findByRole('alertdialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete records' }))
    await waitFor(() => expect(view.getAllByRole('row')).toHaveLength(2))
  })
})

describeGridPattern(Default)
