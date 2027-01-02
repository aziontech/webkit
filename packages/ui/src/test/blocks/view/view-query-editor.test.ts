import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { formatSql } from '../../../../blocks/view/view-query-editor/lib/format-sql'
import { QUERY_EDITOR_COPY } from '../../../../blocks/view/view-query-editor/lib/query-editor-copy'
import CreateDatabasePage from '../../../../blocks/view/view-query-editor/parts/create-database-page.vue'
import ImportCsvPage from '../../../../blocks/view/view-query-editor/parts/import-csv-page.vue'
import {
  sampleCsvOnStart,
  sampleDatabaseName,
  sampleHistory,
  sampleSql,
  sampleTables,
  sampleTablesWithEvents,
  sampleTemplates
} from '../../../../blocks/view/view-query-editor/sample'
import CreateDatabase from '../../../../blocks/view/view-query-editor/variants/create-database.vue'
import ImportCsv from '../../../../blocks/view/view-query-editor/variants/import-csv.vue'
import QueryEditorQuery from '../../../../blocks/view/view-query-editor/variants/query.vue'
import Templates from '../../../../blocks/view/view-query-editor/variants/templates.vue'
import ViewQueryEditor, {
  type QueryEditorTable
} from '../../../../blocks/view/view-query-editor/view-query-editor.vue'
import { installLeaveGuard, type LeaveGuardHook } from '../../../composables/use-leave-guard'
import { announced } from '../../announcer'
import { expectNoA11yViolations } from '../../axe'
import { expectDeleteWaits } from '../../delete-waits'
import { useToastRegion } from '../../toast-region'

const viewQueryEditorProps = {
  name: sampleDatabaseName,
  tables: sampleTables,
  history: sampleHistory,
  sql: sampleSql,
  templates: sampleTemplates
}
const eventsTableProps = {
  ...viewQueryEditorProps,
  tables: sampleTablesWithEvents,
  table: 'tbl-events'
}

const labelOf = (button: Element) => {
  const copy = button.cloneNode(true) as Element
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim() ?? ''
}

useToastRegion()

const drawer = () => document.querySelector('[role="dialog"]') as HTMLElement

const trigger = (header: string) =>
  drawer().querySelector<HTMLElement>(`[aria-label="Table column for ${header}"]`)!

const button = (name: RegExp) =>
  Array.from(drawer().querySelectorAll('button')).find((item) => name.test(labelOf(item)))!
describe('view/view-query-editor Import data from CSV', () => {
  it('maps by header name, skips the rest and lists the errors per line', async () => {
    render(ImportCsv)
    await waitFor(() => expect(drawer()).not.toBeNull())
    expect(drawer().textContent).toContain('Import data into subscribers')
    expect(trigger('Email').textContent).toContain('email')
    expect(trigger('plan_name').textContent).toContain('Skip')
    expect(drawer().textContent).toContain('4 of 7 rows are ready to insert.')
    const errors = drawer().querySelector('[aria-label="Rows with errors"]')!.textContent
    expect(errors).toContain('Line 4: active “maybe” is not true or false (bool).')
    expect(errors).toContain('Line 6: email is empty and cannot be.')
    expect(errors).toContain('Line 8: joined_at “next week” is not a date')
    expect(drawer().querySelector('[aria-label="Import preview"]')!.textContent).toContain(
      'kim, j@example.com'
    )
  })

  it('asks to map a required column on Insert, then inserts the valid rows', async () => {
    render(ImportCsv)
    await waitFor(() => expect(drawer()).not.toBeNull())
    await userEvent.click(button(/^Insert 4 rows$/))
    await waitFor(() => expect(drawer().textContent).toContain('Map a CSV column to plan'))

    await userEvent.click(trigger('plan_name'))
    const option = await waitFor(() => {
      const found = Array.from(document.querySelectorAll('[role="option"]')).find((item) =>
        item.textContent?.trim().startsWith('plan')
      )
      expect(found).toBeTruthy()
      return found as HTMLElement
    })
    await userEvent.click(option)
    await waitFor(() => expect(trigger('plan_name').textContent).toContain('plan'))
    expect(drawer().textContent).not.toContain('Map a CSV column to plan')

    await userEvent.click(button(/^Insert 4 rows$/))
    await waitFor(
      () => expect(document.body.textContent).toContain('4 rows inserted into subscribers.'),
      {
        timeout: 3000
      }
    )
    expect(document.body.textContent).toContain('3 rows with errors were skipped.')
    const rows = document.querySelector('[aria-label="Rows of subscribers"]')!
    expect(rows.textContent).toContain('jane.doe@example.com')
    expect(rows.textContent).not.toContain('ops@example.com')
  })
  it('opens the templates drawer without focusing its search, so a phone keeps its keyboard down', async () => {
    render(Templates)
    const drawer = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!)
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true))
    expect(document.activeElement?.getAttribute('aria-label')).not.toBe('Search templates')
    expect(document.activeElement?.tagName).not.toBe('INPUT')
    expect(drawer.querySelector('[data-slot="panel-body"]')?.contains(document.activeElement)).toBe(
      false
    )
  })

  it('offers the templates it is given and puts the picked one in the editor (A8-B04-8)', async () => {
    const view = render(ViewQueryEditor, {
      props: {
        ...viewQueryEditorProps,
        defaultTemplatesOpen: true,
        templates: [
          {
            title: 'Contar clientes',
            description: 'Conta as linhas da tabela de clientes.',
            icon: 'az az-table',
            sql: 'SELECT COUNT(*) FROM customers;'
          }
        ]
      }
    })
    const panel = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!)
    expect(panel.textContent).toContain('Contar clientes')
    expect(panel.textContent).not.toContain('Create table')
    const card = Array.from(panel.querySelectorAll<HTMLElement>('button')).find((button) =>
      button.textContent?.includes('Contar clientes')
    )!
    await fireEvent.click(card)
    expect(view.emitted<[string]>('update:sql')?.at(-1)?.[0]).toBe(
      'SELECT COUNT(*) FROM customers;'
    )
  })

  it('focuses Filter rows on / with nothing focused', async () => {
    const view = render(ViewQueryEditor, { props: eventsTableProps })
    const field = await waitFor(() => view.getByRole('textbox', { name: 'Filter rows' }))
    ;(document.activeElement as HTMLElement | null)?.blur()
    await fireEvent.keyDown(document.body, { key: '/' })
    await waitFor(() => expect(document.activeElement).toBe(field))
    expect(field.getAttribute('aria-keyshortcuts')).toBe('/')
  })
})

const closeImport = async () => {
  await userEvent.click(button(/^Cancel$/))
  await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull())
}

describe('view/view-query-editor ImportCsv state wraps the block', () => {
  it('asks before the row trash deletes an imported row', async () => {
    const view = render(ImportCsv)
    await waitFor(() => expect(drawer()).not.toBeNull())
    await closeImport()
    const customers = Array.from(
      view.container.querySelectorAll<HTMLElement>('[data-slot="item"][aria-pressed]')
    ).find((item) => item.textContent?.trim() === 'customers')!
    await fireEvent.click(customers)
    await userEvent.click(view.getByRole('button', { name: 'Delete row 1' }))
    const dialog = await waitFor(() => {
      const found = document.querySelector('[role="alertdialog"]') as HTMLElement
      expect(found?.textContent).toContain('Delete row')
      return found
    })
    expect(view.container.textContent).toContain('jane.doe@example.com')
    expect(dialog.textContent).toContain('customers')
  })

  it('asks for the table name when Delete table is chosen', async () => {
    const view = render(ImportCsv)
    await waitFor(() => expect(drawer()).not.toBeNull())
    await closeImport()
    await fireEvent.click(view.container.querySelector('[aria-label="Actions for orders"]')!)
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Delete table' })))
    await waitFor(() =>
      expect(
        document
          .querySelector('[role="alertdialog"]')
          ?.querySelector('input[aria-label="Type orders to confirm."]')
      ).not.toBeNull()
    )
  })
})

describe('view/view-query-editor empty table drop', () => {
  it('emits import-csv with the drop event when a file lands on the empty state', async () => {
    const empty: QueryEditorTable = {
      id: 'tbl-empty',
      name: 'empty_table',
      columns: [{ id: 'c-1', name: 'id', type: 'int8', primaryKey: true, notNull: true }],
      rows: []
    }
    const view = render(ViewQueryEditor, { props: { tables: [empty] } })
    const target = await waitFor(() => {
      const found = view.container.querySelector('[data-testid="empty-state"]')
      expect(found?.textContent).toContain('This table is empty')
      return found as HTMLElement
    })
    await fireEvent.drop(target)
    const [[event, table]] = view.emitted('import-csv') as [[Event, QueryEditorTable]]
    expect(event.type).toBe('drop')
    expect(table.id).toBe('tbl-empty')
  })

  it('disables Insert, Import, Create table and Add column with their reasons and ignores a drop', async () => {
    const empty: QueryEditorTable = {
      id: 'tbl-empty',
      name: 'empty_table',
      columns: [{ id: 'c-1', name: 'id', type: 'int8', primaryKey: true, notNull: true }],
      rows: []
    }
    const reasons = {
      createTableDisabledReason: 'Run CREATE TABLE in the editor.',
      insertRowDisabledReason: 'Run INSERT in the editor.',
      importCsvDisabledReason: 'Importing CSV files is coming soon.',
      addColumnDisabledReason: 'Run ALTER TABLE in the editor.'
    }
    const view = render(ViewQueryEditor, { props: { tables: [empty], ...reasons } })
    const target = await waitFor(() => {
      const found = view.container.querySelector('[data-testid="empty-state"]')
      expect(found?.textContent).toContain('This table is empty')
      return found as HTMLElement
    })
    const byLabel = (label: string) =>
      Array.from(view.container.querySelectorAll('button')).filter(
        (item) => labelOf(item) === label || item.getAttribute('aria-label') === label
      )
    const expectReason = (label: string, reason: string) => {
      const found = byLabel(label)
      expect(found.length).toBeGreaterThan(0)
      for (const item of found) {
        expect(item).toHaveAttribute('aria-disabled', 'true')
        expect(item).toHaveAttribute('title', reason)
      }
    }
    expectReason('Insert', reasons.insertRowDisabledReason)
    expectReason('Insert row', reasons.insertRowDisabledReason)
    expectReason('Import data from CSV', reasons.importCsvDisabledReason)
    expectReason('Create table', reasons.createTableDisabledReason)
    for (const item of byLabel('Insert row')) await fireEvent.click(item)
    await fireEvent.drop(target)
    expect(view.emitted('insert-row')).toBeUndefined()
    expect(view.emitted('import-csv')).toBeUndefined()
    view.unmount()

    const definition = render(ViewQueryEditor, {
      props: { tables: [empty], defaultTableView: 'definition', ...reasons }
    })
    const add = Array.from(definition.container.querySelectorAll('button')).find(
      (item) => labelOf(item) === 'Add column'
    )!
    expect(add).toHaveAttribute('aria-disabled', 'true')
    expect(add).toHaveAttribute('title', reasons.addColumnDisabledReason)
    await fireEvent.click(add)
    expect(definition.emitted('add-column')).toBeUndefined()
    definition.unmount()

    const none = render(ViewQueryEditor, { props: { tables: [], ...reasons } })
    const create = Array.from(none.container.querySelectorAll('button')).filter(
      (item) => labelOf(item) === 'Create table'
    )
    expect(create.length).toBeGreaterThan(0)
    for (const item of create)
      expect(item).toHaveAttribute('title', reasons.createTableDisabledReason)
  })
})

describe('view/view-query-editor block', () => {
  it('marks the open table as pressed and NULL cells with data-null', () => {
    const view = render(ViewQueryEditor, { props: viewQueryEditorProps })
    const options = Array.from(
      view.container.querySelectorAll<HTMLElement>('[data-slot="item"][aria-pressed]')
    ).map((item) => [item.textContent?.trim(), item.getAttribute('aria-pressed')])
    expect(options).toEqual([
      ['customers', 'true'],
      ['orders', 'false'],
      expect.arrayContaining(['false'])
    ])
    expect(view.container.querySelector('[data-null]')?.textContent?.trim()).toBe('NULL')
    expect(view.container.querySelector('[aria-label="Actions for customers"]')).not.toBeNull()
  })

  it('pages the result rows, announces them and drops the dead Insert from Results', async () => {
    const view = render(QueryEditorQuery)
    await waitFor(() => expect(announced()).toBe('3 rows returned.'))
    expect(view.queryByRole('button', { name: 'Insert' })).toBeNull()
    expect(view.queryByRole('navigation', { name: 'Results pagination' })).toBeNull()
  })

  it('translates the page and its parts through labels', () => {
    const view = render(ViewQueryEditor, {
      props: {
        ...viewQueryEditorProps,
        labels: {
          tabEditor: 'Consultas',
          tablesTitle: 'Tabelas',
          actionsFor: (name: string) => `Ações de ${name}`
        }
      }
    })
    expect(view.getByText('Consultas')).toBeTruthy()
    expect(view.getByText('Tabelas')).toBeTruthy()
    expect(view.container.querySelector('[aria-label="Ações de customers"]')).not.toBeNull()
    expect(view.container.querySelector('[aria-label="Actions for customers"]')).toBeNull()
    expect(view.getByRole('button', { name: 'Refresh tables' })).toBeTruthy()
  })
})

describe('view/view-query-editor data contract', () => {
  const ledger: QueryEditorTable = {
    id: 'tbl-ledger',
    name: 'ledger',
    columns: [
      { id: 'c-1', name: 'id', type: 'int8', primaryKey: true, notNull: true },
      { id: 'c-2', name: 'memo', type: 'text', primaryKey: false, notNull: false }
    ],
    rows: [
      { __k: 'l-1', id: 7, memo: 'Acme invoice' },
      { __k: 'l-2', id: 8, memo: 'Refund' }
    ]
  }

  it('renders the tables it is given instead of the sample', () => {
    const view = render(ViewQueryEditor, { props: { tables: [ledger] } })
    expect(view.container.querySelector('[aria-label="Actions for ledger"]')).not.toBeNull()
    expect(view.container.querySelector('[aria-label="Actions for customers"]')).toBeNull()
    expect(view.container.textContent).toContain('Acme invoice')
  })

  it('shows the empty database for an empty list and never the sample while loading', () => {
    const empty = render(ViewQueryEditor, { props: { tables: [] } })
    expect(empty.container.textContent).toContain('No tables yet')
    empty.unmount()
    const loading = render(ViewQueryEditor, { props: { loading: true } })
    expect(loading.container.textContent).not.toContain('customers')
    expect(
      loading.container.querySelector('[data-slot="list-state"][data-type="loading"]')
    ).not.toBeNull()
  })

  it('asks before it deletes a row, then emits delete-rows', async () => {
    const view = render(ViewQueryEditor, { props: { tables: [ledger] } })
    await userEvent.click(view.getByRole('button', { name: 'Delete row 7' }))
    const confirm = await waitFor(() => {
      const dialog = document.querySelector('[role="alertdialog"]') as HTMLElement
      expect(dialog?.textContent).toContain('Delete row')
      return Array.from(dialog.querySelectorAll('button')).find(
        (item) => item.textContent?.trim() === 'Delete row'
      )!
    })
    expect(view.emitted('delete-rows')).toBeUndefined()
    expect(view.container.textContent).toContain('Acme invoice')
    await userEvent.click(confirm)
    const [[event, payload]] = view.emitted('delete-rows') as [
      [Event, { table: QueryEditorTable; rows: QueryEditorTable['rows'] }]
    ]
    expect(event).toBeInstanceOf(Event)
    expect(payload.table.id).toBe('tbl-ledger')
    expect(payload.rows.map((row) => row.__k)).toEqual(['l-1'])
    expect(ledger.rows).toHaveLength(2)
  })

  it('keeps the row until the server confirms the delete, and shows why it was refused', async () => {
    const view = render(ViewQueryEditor, { props: { tables: [ledger] } })
    await expectDeleteWaits({
      view,
      event: 'delete-rows',
      ask: () => userEvent.click(view.getByRole('button', { name: 'Delete row 7' })),
      confirm: 'Delete row',
      listed: () => view.container.textContent!.includes('Acme invoice'),
      removed: { tables: [{ ...ledger, rows: ledger.rows.slice(1) }] }
    })
  })

  it('keeps the table until the server confirms the delete, and shows why it was refused', async () => {
    const view = render(ViewQueryEditor, { props: { tables: [ledger] } })
    await expectDeleteWaits({
      view,
      event: 'delete-table',
      ask: async () => {
        await fireEvent.click(view.getByRole('button', { name: 'Actions for ledger' }))
        await fireEvent.click(await view.findByRole('menuitem', { name: 'Delete table' }))
      },
      confirm: 'Delete table',
      phrase: 'ledger',
      listed: () => view.queryByRole('button', { name: 'Actions for ledger' }) !== null,
      removed: { tables: [] }
    })
  })

  it('asks before it deletes a query, and keeps it until the server confirms', async () => {
    const view = render(ViewQueryEditor, { props: { ...viewQueryEditorProps, tab: 'editor' } })
    const name = `Actions for ${sampleHistory[0]!.sql.replace(/\s+/g, ' ')}`
    await expectDeleteWaits({
      view,
      event: 'delete-query',
      ask: async () => {
        await fireEvent.click(view.getByRole('button', { name }))
        await fireEvent.click(await view.findByRole('menuitem', { name: 'Delete query' }))
      },
      confirm: 'Delete query',
      listed: () => view.queryByRole('button', { name }) !== null,
      removed: { history: sampleHistory.slice(1) }
    })
  })

  it('keeps Sort in place and puts the bulk delete in a selection bar', async () => {
    const view = render(ViewQueryEditor, { props: { tables: [ledger] } })
    const sort = view.getByRole('button', { name: 'Sort' })
    await userEvent.click(view.getAllByRole('checkbox')[1]!)
    expect(view.getByRole('button', { name: 'Sort' })).toBe(sort)
    await userEvent.click(view.getByRole('button', { name: 'Delete 1 row' }))
    await waitFor(() =>
      expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain('Delete row')
    )
    expect(view.emitted('delete-rows')).toBeUndefined()
  })

  it('asks for the table name before it emits delete-table', async () => {
    const view = render(ViewQueryEditor, { props: { tables: [ledger] } })
    await fireEvent.click(view.getByRole('button', { name: 'Actions for ledger' }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Delete table' })))
    const dialog = await waitFor(() => {
      const found = document.querySelector('[role="alertdialog"]') as HTMLElement
      expect(found?.querySelector('input[aria-label="Type ledger to confirm."]')).not.toBeNull()
      return found
    })
    const confirm = Array.from(dialog.querySelectorAll('button')).find(
      (item) => item.textContent?.trim() === 'Delete table'
    )!
    expect(confirm.disabled).toBe(true)
    await userEvent.fill(dialog.querySelector('input')!, 'ledger')
    await userEvent.click(confirm)
    const [[, table]] = view.emitted('delete-table') as [[Event, QueryEditorTable]]
    expect(table.id).toBe('tbl-ledger')
  })

  it('emits run with the statement and shows the result it is given', async () => {
    const view = render(ViewQueryEditor, {
      props: {
        ...viewQueryEditorProps,
        tab: 'editor',
        sql: 'SELECT 1;',
        result: { type: 'message', text: 'Statement executed.' }
      }
    })
    expect(view.container.textContent).toContain('Statement executed.')
    await userEvent.click(view.getByRole('button', { name: 'Run query' }))
    const [[event, sql]] = view.emitted('run') as [[Event, string]]
    expect(event).toBeInstanceOf(Event)
    expect(sql).toBe('SELECT 1;')
  })

  it('shows the error with Try again and emits retry', async () => {
    const view = render(ViewQueryEditor, {
      props: { tables: [ledger], error: 'Could not load the rows of ledger.' }
    })
    expect(view.container.textContent).toContain('Could not load the rows of ledger.')
    await userEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })
  it('says the tables are not available instead of claiming none exist', async () => {
    const view = render(ViewQueryEditor, {
      props: { tables: [ledger], tablesUnavailableReason: "The tables can't be listed here." }
    })
    expect(view.container.textContent).toContain('Tables not available')
    expect(view.container.textContent).toContain("The tables can't be listed here.")
    expect(view.container.textContent).not.toContain('No tables yet')
    expect(view.container.textContent).not.toContain('ledger')
    expect(view.queryByRole('button', { name: 'Create table' })).toBeNull()
    expect(view.getByRole('textbox', { name: 'Search tables' }).hasAttribute('disabled')).toBe(true)
    await expectNoA11yViolations(view.container)
    await userEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('refresh-tables')).toHaveLength(1)
    await userEvent.click(view.getByRole('button', { name: 'Open editor' }))
    expect(view.emitted('update:tab')).toEqual([['editor']])
    await waitFor(() => expect(view.getByRole('button', { name: /Run query/ })).toBeTruthy())
  })
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)
const pressShortcut = (key: string, target: Element = document.body) => {
  const event = new KeyboardEvent('keydown', {
    key,
    metaKey: apple,
    ctrlKey: !apple,
    bubbles: true,
    cancelable: true
  })
  target.dispatchEvent(event)
  return event
}

describe('view/view-query-editor keyboard', () => {
  it('runs the query on Command Enter from the SQL editor', async () => {
    const view = render(ViewQueryEditor, {
      props: { ...viewQueryEditorProps, tab: 'editor', sql: 'SELECT 1;' }
    })
    const run = view.getByRole('button', { name: 'Run query' })
    expect(run.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    const editor = view.getByRole('textbox', { name: 'SQL editor' })
    editor.focus()
    const event = pressShortcut('Enter', editor)
    expect(event.defaultPrevented).toBe(true)
    const [[payload, sql]] = view.emitted('run') as [[Event, string]]
    expect(payload).toBe(event)
    expect(sql).toBe('SELECT 1;')
  })

  it('runs the query once on Command Enter from inside Monaco, which swallows the key', async () => {
    const view = render(ViewQueryEditor, {
      props: { ...viewQueryEditorProps, tab: 'editor', sql: 'SELECT 1;' }
    })
    const host = view.getByTestId('code-editor__monaco')
    const monacoInput = document.createElement('textarea')
    monacoInput.addEventListener('keydown', (event) => event.stopPropagation())
    host.appendChild(monacoInput)
    monacoInput.focus()
    const event = pressShortcut('Enter', monacoInput)
    expect(event.defaultPrevented).toBe(true)
    const runs = view.emitted('run') as [Event, string][]
    expect(runs).toHaveLength(1)
    expect(runs[0]?.[1]).toBe('SELECT 1;')
    pressShortcut('Enter', monacoInput)
    expect(view.emitted('run')).toHaveLength(2)
  })

  it('does not run on Command Enter while a query is in flight', () => {
    const view = render(ViewQueryEditor, {
      props: { ...viewQueryEditorProps, tab: 'editor', sql: 'SELECT 1;', running: true }
    })
    pressShortcut('Enter')
    expect(view.emitted('run')).toBeUndefined()
  })

  it('submits Create database on Command Enter', async () => {
    const view = render(CreateDatabase)
    const name = view.getByRole('textbox', { name: 'Name' })
    expect(
      view.getByRole('button', { name: 'Create database' }).getAttribute('aria-keyshortcuts')
    ).toBe('Meta+Enter Control+Enter')
    const hint = view
      .getByRole('button', { name: 'Create database' })
      .querySelector('[data-testid="shortcut-hint"]')!
    expect(hint.classList.contains('pointer-coarse:hidden')).toBe(true)
    pressShortcut('Enter', name)
    await waitFor(() => expect(view.getByText('This field is required.')).toBeTruthy())
  })
})

describe('view/view-query-editor CreateDatabase page frame (F12-QK-2)', () => {
  it('takes the create-page measure and keeps the SaveBar last in the scroll region', () => {
    const view = render(CreateDatabasePage)
    const bar = view.getByTestId('save-bar')
    const region = bar.parentElement!
    expect(region.lastElementChild).toBe(bar)
    expect(region.classList.contains('overflow-auto')).toBe(true)
    expect(region.classList.contains('flex-col')).toBe(true)
    const column = region.firstElementChild!
    expect(column.classList.contains('layout-column-form-single')).toBe(true)
    expect(column.classList.contains('flex-1')).toBe(true)
  })
})

describe('view/view-query-editor CreateDatabase page is props in, events out (A7-R6-3)', () => {
  it('emits the values and shows a refused name from the app', async () => {
    const view = render(CreateDatabasePage)
    await userEvent.type(view.getByRole('textbox', { name: 'Name' }), 'acme-store')
    await userEvent.click(view.getByRole('button', { name: 'Create database' }))
    expect(view.emitted<[{ name: string }]>('submit')?.[0]?.[0]?.name).toBe('acme-store')
    await view.rerender({ saving: true })
    await view.rerender({ saving: false, nameError: 'A database named acme-store already exists.' })
    await waitFor(() =>
      expect(view.getByText('A database named acme-store already exists.')).toBeTruthy()
    )
    expect(document.body.textContent).not.toContain('Database acme-store created.')
  })

  it('shows the account and breadcrumb it is given', () => {
    const view = render(CreateDatabasePage, {
      props: {
        account: 'Quinn Park',
        breadcrumb: [{ label: 'Stores', href: '/stores' }, { label: 'New store' }]
      }
    })
    expect(view.getByText('Stores')).toBeTruthy()
    expect(view.getByText('New store')).toBeTruthy()
    expect(view.getByTestId('app-header-account').textContent).toContain('QP')
  })

  it('emits cancel at once when clean and after Discard when dirty', async () => {
    const view = render(CreateDatabasePage)
    await userEvent.click(view.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1))
    await userEvent.type(view.getByRole('textbox', { name: 'Name' }), 'orders-eu')
    await userEvent.click(view.getByRole('button', { name: 'Back to databases' }))
    const dialog = await view.findByRole('alertdialog')
    expect(view.emitted('cancel')).toHaveLength(1)
    await userEvent.click(within(dialog).getByRole('button', { name: /discard/i }))
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(2))
  })
})

describe('view/view-query-editor import drawer leave guard', () => {
  const uninstalls: (() => void)[] = []
  afterEach(() => {
    uninstalls.splice(0).forEach((uninstall) => uninstall())
  })

  it('blocks a guarded route change while the import drawer is open with a changed mapping', async () => {
    const hooks: LeaveGuardHook[] = []
    uninstalls.push(installLeaveGuard({ beforeEach: (hook: LeaveGuardHook) => hooks.push(hook) }))
    render(ImportCsv)
    await waitFor(() => expect(drawer()).not.toBeNull())
    expect(await hooks[0]!({ path: '/sql' }, { path: '/sql/1' })).toBe(true)

    await userEvent.click(trigger('plan_name'))
    const option = await waitFor(() => {
      const found = Array.from(document.querySelectorAll('[role="option"]')).find((item) =>
        item.textContent?.trim().startsWith('plan')
      )
      expect(found).toBeTruthy()
      return found as HTMLElement
    })
    await userEvent.click(option)
    await waitFor(() => expect(trigger('plan_name').textContent).toContain('plan'))

    const leaving = hooks[0]!({ path: '/sql' }, { path: '/sql/1' })
    const ask = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
      expect(found?.textContent).toContain('Discard')
      return found!
    })
    await userEvent.click(within(ask).getByRole('button', { name: /keep editing/i }))
    expect(await leaving).toBe(false)
    expect(drawer()).not.toBeNull()
  })
})

describe('view/view-query-editor toolbar controls', () => {
  const item = async (name: string) =>
    waitFor(() => {
      const found = Array.from(document.querySelectorAll<HTMLElement>('[role^="menuitem"]')).find(
        (row) => labelOf(row) === name
      )
      expect(found).toBeTruthy()
      return found!
    })
  const firstColumn = (table: HTMLElement) =>
    Array.from(table.querySelectorAll('tbody tr')).map((row) =>
      Number(/\d+/.exec(row.textContent ?? '')?.[0])
    )

  it('sorts the rows by a column in either direction, and clears the sort', async () => {
    const view = render(ViewQueryEditor, { props: eventsTableProps })
    const table = view.getAllByRole('table')[0]!
    const before = firstColumn(table)
    await userEvent.click(view.getByRole('button', { name: 'Sort' }))
    await userEvent.click(await item('id'))
    await userEvent.click(await item('Descending'))
    await waitFor(() => expect(firstColumn(table)[0]).toBeGreaterThan(before[0]!))
    expect(firstColumn(table)).toEqual([...firstColumn(table)].sort((a, b) => b - a))
    await userEvent.click(await item('Clear sort'))
    await waitFor(() => expect(firstColumn(table)).toEqual(before))
  })

  it('formats the query and says so', async () => {
    const view = render(ViewQueryEditor, {
      props: {
        ...viewQueryEditorProps,
        tab: 'editor',
        sql: 'select id, name from customers where id = 1;'
      }
    })
    await userEvent.click(view.getByRole('button', { name: 'Prettify' }))
    expect(view.emitted('update:sql')?.at(-1)).toEqual([
      'SELECT id, name\nFROM customers\nWHERE id = 1;'
    ])
    await waitFor(() => expect(announced()).toContain('Query formatted.'))
  })

  it('keeps strings, comments and a formatted query unchanged', () => {
    const sql = "-- select from here\nSELECT 'a  from  b'\nFROM customers;"
    expect(formatSql(sql)).toBe(sql)
    expect(formatSql(formatSql(sql))).toBe(sql)
  })

  it('hides and shows a result column', async () => {
    const view = render(QueryEditorQuery)
    const headers = () => view.getAllByRole('columnheader').map((cell) => cell.textContent?.trim())
    const before = headers()
    await userEvent.click(view.getByRole('button', { name: 'Toggle columns' }))
    const row = await item(before[0]!)
    expect(row.getAttribute('aria-checked')).toBe('true')
    await userEvent.click(row)
    await waitFor(() => expect(headers()).toEqual(before.slice(1)))
    await userEvent.click(row)
    await waitFor(() => expect(headers()).toEqual(before))
  })
})

describe('view/view-query-editor unknown tables (A9-B07-1)', () => {
  it('holds the pane with skeletons while an empty list loads, never No tables yet', () => {
    const view = render(ViewQueryEditor, { props: { tables: [], loading: true } })
    expect(view.container.textContent).not.toContain('No tables yet')
    expect(view.container.textContent).not.toContain('No tables created yet')
    expect(
      Array.from(view.container.querySelectorAll('button')).some(
        (item) => labelOf(item) === 'Create table'
      )
    ).toBe(false)
    expect(view.container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThan(1)
  })

  it.each([[[]], [undefined]])(
    'shows the load error with Try again and never claims there are no tables (%j)',
    async (tables) => {
      const view = render(ViewQueryEditor, {
        props: { tables, error: 'Could not load the tables.' }
      })
      expect(view.container.textContent).toContain('Could not load the tables.')
      expect(view.container.textContent).not.toContain('No tables yet')
      expect(view.container.textContent).not.toContain('No tables created yet')
      await userEvent.click(view.getByRole('button', { name: 'Try again' }))
      expect(view.emitted('retry')).toHaveLength(1)
    }
  )
})

describe('view/view-query-editor results and history (A9-B07-2, A9-B07-11)', () => {
  const history = [
    { id: 'h-1', sql: 'SELECT id FROM orders;' },
    { id: 'h-2', sql: 'SELECT id FROM customers;' }
  ]
  afterEach(async () => {
    await page.viewport(414, 896)
  })

  it('says a SELECT returned no rows instead of Ready to execute', async () => {
    const view = render(ViewQueryEditor, {
      props: {
        ...viewQueryEditorProps,
        tab: 'editor',
        result: { type: 'rows', columns: ['id'], rows: [] }
      }
    })
    expect(view.container.textContent).toContain('No rows returned')
    expect(view.container.textContent).not.toContain('Ready to execute')
    await view.rerender({ result: null })
    expect(view.container.textContent).toContain('Ready to execute')
  })

  it('tells a history search miss from an empty history and clears it', async () => {
    await page.viewport(1280, 900)
    const view = render(ViewQueryEditor, {
      props: { ...viewQueryEditorProps, tab: 'editor', history }
    })
    await userEvent.fill(view.getByRole('textbox', { name: 'Search queries' }), 'zzz')
    await waitFor(() => expect(view.container.textContent).toContain('No queries match “zzz”'))
    expect(view.container.textContent).not.toContain('No queries yet')
    await userEvent.click(view.getByRole('button', { name: 'Clear search' }))
    await waitFor(() => expect(view.container.textContent).toContain(history[0]!.sql))
    await view.rerender({ history: [] })
    await waitFor(() => expect(view.container.textContent).toContain('No queries yet'))
  })

  it('closes the panel on a phone when a past query is picked or run', async () => {
    await page.viewport(414, 896)
    const view = render(ViewQueryEditor, {
      props: { ...viewQueryEditorProps, tab: 'editor', history }
    })
    const reopen = () => view.findByRole('button', { name: 'History' })
    await fireEvent.click(await reopen())
    await fireEvent.click(await view.findByText(history[1]!.sql))
    expect(view.emitted<[string]>('update:sql')?.at(-1)?.[0]).toBe(history[1]!.sql)
    await fireEvent.click(await reopen())
    await fireEvent.click(
      await view.findByRole('button', { name: `Actions for ${history[0]!.sql}` })
    )
    await fireEvent.click(await view.findByRole('menuitem', { name: 'Run query' }))
    expect(view.emitted<[Event, string]>('run')?.at(-1)?.[1]).toBe(history[0]!.sql)
    await reopen()
  })
})

describe('view/view-query-editor import drawer lock (A9-B07-3)', () => {
  it('stays open on Escape, with no Close, while the rows are inserted', async () => {
    const view = render(ImportCsvPage, {
      props: {
        tables: sampleTables,
        defaultCsv: sampleCsvOnStart,
        defaultOpen: true,
        importing: true
      }
    })
    await waitFor(() => expect(drawer()).not.toBeNull())
    await fireEvent.keyDown(drawer(), { key: 'Escape' })
    expect(within(drawer()).queryByRole('button', { name: 'Close' })).toBeNull()
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(drawer()).not.toBeNull()
    expect(drawer().dataset['state']).not.toBe('closed')
    await view.rerender({ importing: false, error: 'The insert was refused.' })
    await waitFor(() => expect(drawer().textContent).toContain('The insert was refused.'))
    await fireEvent.keyDown(drawer(), { key: 'Escape' })
    await waitFor(() => expect(drawer()).toBeNull())
  })
})

describe('view/view-query-editor delete table copy (A9-B07-14)', () => {
  it('names one row in the singular', () => {
    const { deleteTableDescription } = QUERY_EDITOR_COPY
    expect(deleteTableDescription({ name: 'events', rows: [{}] })).toContain('its 1 row are')
    expect(deleteTableDescription({ name: 'events', rows: [{}, {}] })).toContain('its 2 rows are')
  })
})

describe('view/view-query-editor with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewQueryEditor)
    await waitFor(() => expect(view.container.textContent).toContain('No tables yet'))
    expect(view.container.textContent).not.toContain('customers')
    expect(view.container.textContent).not.toContain('orders-eu')
  })

  it('says there are no templates, with no search over an empty list', async () => {
    render(ViewQueryEditor, { props: { tab: 'editor', defaultTemplatesOpen: true } })
    await waitFor(() => expect(drawer()?.textContent).toContain('No templates yet'))
    expect(drawer().querySelector('input')).toBeNull()
  })
})
