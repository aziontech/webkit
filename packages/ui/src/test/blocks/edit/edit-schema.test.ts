import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import type {
  SchemaEditorNewTable,
  SchemaEditorTable
} from '../../../../blocks/edit/edit-schema/edit-schema.vue'
import EditSchema from '../../../../blocks/edit/edit-schema/edit-schema.vue'
import { tableDefinition } from '../../../../blocks/edit/edit-schema/lib/column-constraints'
import {
  sampleCsv,
  sampleRelations,
  sampleTables
} from '../../../../blocks/edit/edit-schema/sample'
import AddColumn from '../../../../blocks/edit/edit-schema/variants/add-column.vue'
import ChangeType from '../../../../blocks/edit/edit-schema/variants/change-type.vue'
import ImportCsv from '../../../../blocks/edit/edit-schema/variants/import-csv.vue'
import InsertRow from '../../../../blocks/edit/edit-schema/variants/insert-row.vue'
import TruncateTable from '../../../../blocks/edit/edit-schema/variants/truncate-table.vue'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const drawer = () => document.querySelector('[role="dialog"]') as HTMLElement

const labelOf = (node: Node): string =>
  node.nodeType === Node.TEXT_NODE
    ? (node.textContent ?? '')
    : node instanceof Element && node.getAttribute('aria-hidden') === 'true'
      ? ''
      : Array.from(node.childNodes).map(labelOf).join('')

const submitButton = (label: string) =>
  Array.from(drawer().querySelectorAll('button')).find(
    (button) => labelOf(button).trim() === label
  )!

const columnNames = () =>
  Array.from(drawer().querySelectorAll<HTMLInputElement>('input[placeholder="column_name"]'))
const tableNameInput = () =>
  within(document.querySelector<HTMLElement>('form[aria-label="Create table"]')!).getAllByRole(
    'textbox',
    { name: /^Name/ }
  )[0] as HTMLInputElement

describe('edit/edit-schema Create table', () => {
  it('reads a CSV into columns with guessed types and previews the rows', async () => {
    render(ImportCsv)
    await waitFor(() => expect(drawer()).not.toBeNull())
    expect(columnNames().map((input) => input.value)).toEqual([
      'id',
      'customer_id',
      'email',
      'plan',
      'active',
      'joined_at'
    ])
    expect(drawer().textContent).toContain('6 columns and 6 rows read')
    expect(drawer().querySelector('[aria-label="CSV preview"]')?.textContent).toContain(
      'kim, j@example.com'
    )
    expect(tableNameInput().value).toBe('subscribers')
  })

  const newTable = (view: ReturnType<typeof render>) =>
    (view.emitted('create-table') as [Event, SchemaEditorNewTable][] | undefined)?.at(-1)?.[1]

  const createFromCsv = async () => {
    const view = render(EditSchema, {
      props: { defaultCsv: sampleCsv, defaultDraft: { relations: sampleRelations } }
    })
    await waitFor(() => expect(drawer()).not.toBeNull())
    return view
  }

  it('sends the CSV rows and the foreign key under the new name of a renamed column', async () => {
    const view = await createFromCsv()
    await fireEvent.update(columnNames()[1]!, 'buyer_id')
    await fireEvent.update(columnNames()[5]!, 'signup_at')
    await waitFor(() =>
      expect(
        Array.from(drawer().querySelectorAll('[data-testid="select-trigger"]')).some((trigger) =>
          trigger.textContent?.includes('buyer_id')
        )
      ).toBe(true)
    )
    await fireEvent.click(submitButton('Create'))
    const table = newTable(view)!
    expect(table.relations.map((relation) => relation.column)).toEqual(['buyer_id'])
    expect(table.rows).toHaveLength(6)
    expect(table.rows[0]).toEqual({
      id: '1',
      buyer_id: '1',
      email: 'ada@example.com',
      plan: 'pro',
      active: 'true',
      signup_at: '2026-03-02'
    })
  })

  it('leaves a removed column out of the rows and asks to complete its foreign key', async () => {
    const view = await createFromCsv()
    await fireEvent.update(columnNames()[4]!, '')
    await fireEvent.update(columnNames()[1]!, '')
    await fireEvent.click(submitButton('Create'))
    await waitFor(() =>
      expect(drawer().textContent).toContain(
        'Choose the column, the table and the column it references.'
      )
    )
    expect(newTable(view)).toBeUndefined()
    await fireEvent.update(columnNames()[1]!, 'customer_id')
    await fireEvent.click(submitButton('Create'))
    expect(Object.keys(newTable(view)!.rows[0]!)).toEqual([
      'id',
      'customer_id',
      'email',
      'plan',
      'joined_at'
    ])
  })

  it('draws the columns and foreign keys with AttributeEditor and moves a column', async () => {
    render(EditSchema, { props: { tables: sampleTables } })
    await waitFor(() => expect(drawer()).not.toBeNull())
    expect(drawer().querySelector('[data-grip]')).toBeNull()
    const columns = drawer().querySelector('[aria-label="Columns"]')?.closest('[data-mode]')
    expect(columns).not.toBeNull()
    expect(drawer().textContent).toContain('No foreign keys.')
    await fireEvent.click(
      within(columns as HTMLElement).getByRole('button', { name: 'Move item 1 down' })
    )
    await waitFor(() =>
      expect(columnNames().map((input) => input.value)).toEqual(['created_at', 'id'])
    )
  })

  it('asks to complete a foreign key after Create', async () => {
    render(EditSchema, { props: { tables: sampleTables } })
    await waitFor(() => expect(drawer()).not.toBeNull())
    const add = Array.from(drawer().querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Add foreign key'
    )!
    await fireEvent.click(add)
    const create = Array.from(drawer().querySelectorAll('button')).find(
      (button) => labelOf(button).trim() === 'Create'
    )!
    await fireEvent.click(create)
    await waitFor(() =>
      expect(drawer().textContent).toContain(
        'Choose the column, the table and the column it references.'
      )
    )
  })
})

const invoices: SchemaEditorTable = {
  name: 'invoices',
  columns: [
    { name: 'id', type: 'int8', primaryKey: true, notNull: true, defaultValue: '' },
    { name: 'amount', type: 'numeric', primaryKey: false, notNull: true, defaultValue: '' }
  ],
  rowCount: 7
}

describe('edit/edit-schema data contract', () => {
  it('renders the tables it is given instead of the sample', async () => {
    const { container } = render(EditSchema, { props: { tables: [invoices], dialog: 'none' } })
    await waitFor(() => expect(container.textContent).toContain('invoices'))
    expect(container.textContent).toContain('7 Rows')
    expect(container.textContent).toContain('amount')
    expect(container.textContent).not.toContain('customers')
  })

  it('shows only the type name in a column Type picker, not the type description', async () => {
    render(EditSchema, { props: { tables: [invoices] } })
    await waitFor(() => expect(drawer()).not.toBeNull())
    const trigger = drawer().querySelector<HTMLElement>('[data-testid="select-trigger"]')!
    await waitFor(() => expect(trigger.textContent).toContain('int8'))
    expect(trigger.textContent).not.toContain('Signed eight-byte integer')
  })

  it('emits create-table with the values and closes once the request ends', async () => {
    const { emitted, rerender } = render(EditSchema, { props: { tables: [invoices] } })
    await waitFor(() => expect(drawer()).not.toBeNull())
    const name = tableNameInput()
    await fireEvent.update(name, 'events')
    await fireEvent.click(submitButton('Create'))
    const [[event, table]] = emitted('create-table') as [
      [Event, { name: string; columns: { name: string }[] }]
    ]
    expect(event).toBeInstanceOf(Event)
    expect(table.name).toBe('events')
    expect(table.columns.map((column) => column.name)).toEqual(['id', 'created_at'])
    await rerender({ loading: true })
    await rerender({ loading: false })
    await waitFor(() => expect(document.body.textContent).toContain('Table events created.'))
  })

  it('shows a refused Create table on the Name field and keeps the drawer', async () => {
    render(EditSchema, {
      props: { defaultDraft: { name: 'invoices' }, error: 'A table named invoices already exists.' }
    })
    await waitFor(() => expect(drawer()).not.toBeNull())
    expect(drawer().textContent).toContain('A table named invoices already exists.')
    expect(drawer().textContent).toContain("The table wasn't created.")
  })

  it('emits add-column and adds the column only after the request succeeds', async () => {
    const { emitted, rerender, container } = render(EditSchema, {
      props: { tables: [invoices], dialog: 'column', defaultColumn: { name: 'phone' } }
    })
    await waitFor(() => expect(drawer()).not.toBeNull())
    await fireEvent.click(submitButton('Add'))
    const [[event, payload]] = emitted('add-column') as [
      [Event, { table: SchemaEditorTable; column: { name: string; type: string } }]
    ]
    expect(event).toBeInstanceOf(Event)
    expect(payload.table.name).toBe('invoices')
    expect(payload.column).toMatchObject({ name: 'phone', type: 'text' })
    expect(container.textContent).not.toContain('phone')
    await rerender({ loading: true })
    await rerender({ loading: false })
    await waitFor(() =>
      expect(document.body.textContent).toContain('Column phone added to invoices.')
    )
    expect(container.textContent).toContain('phone')
  })

  it('keeps the drawer and raises Try again when the change fails', async () => {
    const { emitted, rerender } = render(EditSchema, {
      props: { tables: [invoices], dialog: 'column', defaultColumn: { name: 'phone' } }
    })
    await waitFor(() => expect(drawer()).not.toBeNull())
    await fireEvent.click(submitButton('Add'))
    await rerender({ loading: true })
    await rerender({ loading: false, error: 'The database did not answer.' })
    await waitFor(() => expect(document.body.textContent).toContain("The column wasn't added."))
    expect(drawer()).not.toBeNull()
    const retry = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Try again'
    )!
    await fireEvent.click(retry)
    expect(emitted('add-column')).toHaveLength(2)
  })
})

describe('edit/edit-schema Type picker', () => {
  const typeTrigger = () =>
    Array.from(drawer().querySelectorAll<HTMLElement>('[data-testid="select-trigger"]')).find(
      (trigger) => trigger.textContent?.includes('varchar') || trigger.textContent?.includes('text')
    )!

  it('marks the Name field of the Add column drawer as required', async () => {
    render(AddColumn)
    const name = await waitFor(() => drawer().querySelector<HTMLInputElement>('input')!)
    expect(name.required || name.getAttribute('aria-required') === 'true').toBe(true)
  })

  it('shows only the type name in the Add column and Change type triggers', async () => {
    const { unmount } = render(AddColumn)
    await waitFor(() => expect(typeTrigger().textContent).toContain('varchar'))
    expect(typeTrigger().textContent).not.toContain('Variable-length')
    unmount()
    render(ChangeType)
    const trigger = await waitFor(() => {
      const el = document.querySelector<HTMLElement>(
        '[role="dialog"] [data-testid="select-trigger"]'
      )
      expect(el?.textContent?.trim()).toBeTruthy()
      return el!
    })
    expect(trigger.textContent).not.toMatch(/[a-z0-9][A-Z][a-z]+/)
  })

  it('confirms the irreversible Change type with the danger look', async () => {
    render(ChangeType)
    const confirm = await waitFor(() => {
      const el = Array.from(
        document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')
      ).find((button) => labelOf(button).trim() === 'Change type')
      expect(el).toBeTruthy()
      return el!
    })
    expect(confirm.getAttribute('data-variant')).toBe('danger')
  })

  it('offers NULL as the placeholder only for nullable columns', async () => {
    render(InsertRow)
    const email = await waitFor(() => {
      const field = Array.from(drawer().querySelectorAll('[data-slot="field"]')).find((node) =>
        node.querySelector('label')?.textContent?.trim().startsWith('email')
      )
      expect(field).toBeTruthy()
      return field!.querySelector('input') as HTMLInputElement
    })
    expect(email.placeholder).not.toBe('NULL')
  })

  it('marks NOT NULL columns with no default as required fields, not with a Required word', async () => {
    render(InsertRow)
    const email = await waitFor(() => {
      const field = Array.from(drawer().querySelectorAll('[data-slot="field"]')).find((node) =>
        node.querySelector('label')?.textContent?.trim().startsWith('email')
      )
      expect(field).toBeTruthy()
      return field as HTMLElement
    })
    expect(email.querySelector('input')?.getAttribute('aria-required')).toBe('true')
    expect(email.querySelector('label')?.textContent).toContain('*')
    expect(drawer().textContent).not.toContain('Required.')
  })

  it('moves from the search field to the options with ArrowDown and closes on Escape', async () => {
    render(AddColumn)
    await waitFor(() => expect(typeTrigger()).toBeTruthy())
    await userEvent.click(typeTrigger())
    const search = await waitFor(() => {
      const field = document.querySelector<HTMLInputElement>('input[aria-label="Search types"]')
      expect(field).not.toBeNull()
      return field!
    })
    search.focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('option'))
    search.focus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() =>
      expect(document.querySelector('input[aria-label="Search types"]')).toBeNull()
    )
    expect(drawer()).not.toBeNull()
  })
})

describe('edit/edit-schema Change type and Truncate', () => {
  it('edits the type in a drawer, not a dialog, and holds the submit until the type differs', async () => {
    render(EditSchema, {
      props: { tables: [invoices], dialog: 'alter', defaultAlterColumn: 'amount' }
    })
    await waitFor(() => expect(drawer()).not.toBeNull())
    expect(document.querySelector('[role="alertdialog"]')).toBeNull()
    expect(drawer().querySelector('form[aria-label="Change the type of amount"]')).not.toBeNull()
    expect(drawer().querySelector('[aria-label="Statements that will run"]')).not.toBeNull()
    expect(submitButton('Change type').disabled).toBe(true)
  })

  it('keeps the primary key, NOT NULL and defaults in the statements that will run', async () => {
    const columns = sampleTables[0]!.columns
    expect(tableDefinition(columns)).toBe(
      'id int8 PRIMARY KEY NOT NULL, name text NOT NULL, email varchar NOT NULL, created_at timestamptz DEFAULT now()'
    )
    expect(
      tableDefinition([
        { name: 'a', type: 'int8', primaryKey: true, notNull: true, defaultValue: '' },
        { name: 'b', type: 'int8', primaryKey: true, notNull: true, defaultValue: '' }
      ])
    ).toBe('a int8 NOT NULL, b int8 NOT NULL, PRIMARY KEY (a, b)')
    render(EditSchema, {
      props: { tables: sampleTables, dialog: 'alter', defaultAlterColumn: 'email' }
    })
    await waitFor(() => expect(drawer()).not.toBeNull())
    await waitFor(() =>
      expect(drawer().querySelector('textarea')?.value).toContain('id int8 PRIMARY KEY NOT NULL')
    )
  })

  it('emits change-type with the column and the new type once it differs', async () => {
    const { emitted } = render(EditSchema, {
      props: { tables: [invoices], dialog: 'none' }
    })
    const actions = await waitFor(() => {
      const trigger = document.querySelector<HTMLElement>('[aria-label="Actions for amount"]')
      expect(trigger).not.toBeNull()
      return trigger!
    })
    await userEvent.click(actions)
    const item = await waitFor(() => {
      const el = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]')).find(
        (node) => node.textContent?.trim() === 'Change type'
      )
      expect(el).toBeTruthy()
      return el!
    })
    await userEvent.click(item)
    await waitFor(() => expect(drawer()).not.toBeNull())
    const submit = submitButton('Change type')
    expect(submit.disabled).toBe(true)
    await userEvent.click(drawer().querySelector<HTMLElement>('[data-testid="select-trigger"]')!)
    const text = await waitFor(() => {
      const option = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).find(
        (node) => node.textContent?.trim().startsWith('text')
      )
      expect(option).toBeTruthy()
      return option!
    })
    await userEvent.click(text)
    await waitFor(() => expect(submitButton('Change type').disabled).toBe(false))
    await fireEvent.click(submitButton('Change type'))
    const [[event, payload]] = emitted('change-type') as [
      [Event, { table: SchemaEditorTable; column: { name: string }; type: string }]
    ]
    expect(event).toBeInstanceOf(Event)
    expect(payload.table.name).toBe('invoices')
    expect(payload.column.name).toBe('amount')
    expect(payload.type).toBe('text')
  })

  it('keeps Truncate table a confirmation dialog that names the table', async () => {
    render(TruncateTable)
    const dialog = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('[role="alertdialog"]')
      expect(el).not.toBeNull()
      return el!
    })
    expect(dialog.textContent).toContain('Truncate customers')
    expect(within(dialog).getByRole('textbox', { name: 'Type customers to confirm.' })).toBeTruthy()
    expect(dialog.querySelector('[aria-label="Statement that will run"]')).not.toBeNull()
  })

  it('leaves the success toast to the page when notify is false', async () => {
    const { emitted, rerender } = render(EditSchema, {
      props: {
        tables: [invoices],
        dialog: 'column',
        defaultColumn: { name: 'phone' },
        notify: false
      }
    })
    await waitFor(() => expect(drawer()).not.toBeNull())
    await fireEvent.click(submitButton('Add'))
    expect(emitted('add-column')).toHaveLength(1)
    await rerender({ loading: true })
    await rerender({ loading: false })
    await waitFor(() => expect(drawer()).toBeNull())
    expect(document.body.textContent).not.toContain('Column phone added to invoices.')
  })
})

describe('edit/edit-schema with no tables', () => {
  it('shows the empty state with Create table, and no sample', async () => {
    const view = render(EditSchema, { props: { dialog: 'none' } })
    const empty = view.getByTestId('edit-schema__empty')
    expect(empty.textContent).toContain('No tables yet')
    expect(document.body.textContent).not.toContain('customers')
    expect(view.queryByRole('button', { name: 'Insert row' })).toBeNull()
    await fireEvent.click(within(empty).getByRole('button', { name: 'Create table' }))
    await waitFor(() => expect(drawer()).not.toBeNull())
    expect(drawer().textContent).not.toContain('acme-store')
  })

  it('opens the table dialogs only once there is a table', async () => {
    const view = render(EditSchema, { props: { dialog: 'row' } })
    expect(drawer()).toBeNull()
    await view.rerender({ tables: sampleTables })
    await waitFor(() => expect(drawer()?.textContent).toContain('customers'))
  })
})

describe('edit/edit-schema labels', () => {
  it('rewords the drawer and the table through labels', async () => {
    const labels = {
      createTable: 'Criar tabela',
      generalGroup: 'Geral',
      addColumn: 'Adicionar coluna'
    }
    render(EditSchema, { props: { tables: sampleTables, labels } })
    await waitFor(() => expect(drawer()).not.toBeNull())
    expect(drawer().textContent).toContain('Criar tabela')
    expect(drawer().textContent).toContain('Geral')
    expect(drawer().textContent).toContain('Foreign keys')
    expect(document.body.textContent).toContain('Adicionar coluna')
  })
})
