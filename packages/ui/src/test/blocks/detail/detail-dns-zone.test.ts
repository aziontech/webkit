import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import DetailDnsZone from '../../../../blocks/detail/detail-dns-zone/detail-dns-zone.vue'
import { DNS_ZONE_COPY } from '../../../../blocks/detail/detail-dns-zone/dns-zone-copy'
import { parseZoneFile } from '../../../../blocks/detail/detail-dns-zone/dns-zone-file'
import ImportZoneFileDrawer from '../../../../blocks/detail/detail-dns-zone/parts/import-zone-file-drawer.vue'
import {
  sampleRecords,
  sampleZone,
  sampleZoneFile
} from '../../../../blocks/detail/detail-dns-zone/sample'
import ImportZoneFile from '../../../../blocks/detail/detail-dns-zone/variants/import-zone-file.vue'
import Records from '../../../../blocks/detail/detail-dns-zone/variants/records.vue'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

useToastRegion()

afterEach(() => cleanup())

const buttonByText = (text: string, root: Document | HTMLElement = document) =>
  Array.from(root.querySelectorAll('button, a')).find(
    (button) => button.textContent?.trim() === text
  ) as HTMLElement

const filterBy = async (root: HTMLElement, name: string, text: string) => {
  const input = within(root).getByRole('combobox', { name })
  await fireEvent.update(input, text)
  await fireEvent.keyDown(input, { key: 'Enter' })
}

const wait = { timeout: 4000 }

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})
describe('detail/detail-dns-zone', () => {
  it('filters records through the property filter and clears a no-match', async () => {
    const view = render(Records)
    const root = view.container as HTMLElement
    expect(root.textContent).toContain('192.0.2.1')
    await filterBy(root, 'Filter records', 'Type = MX')
    await waitFor(() => expect(root.textContent).toContain('No matching records'))
    expect(root.textContent).not.toContain('192.0.2.1')
    await fireEvent.click(buttonByText('Clear filters', root))
    await waitFor(() => expect(root.textContent).toContain('192.0.2.1'))
  })

  it('renders the records it is given and emits the list actions', async () => {
    const view = render(DetailDnsZone, {
      props: {
        tab: 'records',
        zone: sampleZone,
        records: [
          {
            id: '500001',
            name: 'docs',
            type: 'CNAME',
            value: 'docs.example.net',
            ttl: 300,
            policy: 'simple',
            weight: null,
            description: 'Docs site.'
          }
        ]
      }
    })
    const root = view.container as HTMLElement
    expect(root.textContent).toContain('docs.example.net')
    expect(root.textContent).not.toContain('192.0.2.1')
    const type = within(root).getByRole('cell', { name: 'CNAME' })
    expect(type.querySelector('[data-slot="table-cell-category"]')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    await fireEvent.click(buttonByText('Add record', root))
    expect(view.emitted<unknown[]>('refresh')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(view.emitted<unknown[]>('create')).toHaveLength(1)
  })

  it('keeps Add record and the row Edit focusable but disabled with the reasons it is given', async () => {
    const view = render(DetailDnsZone, {
      props: {
        tab: 'records',
        zone: sampleZone,
        records: sampleRecords,
        createDisabledReason: 'Adding records is coming soon.',
        editDisabledReason: 'Editing records is coming soon.'
      }
    })
    const root = view.container as HTMLElement
    const add = buttonByText('Add record', root)
    expect(add).toHaveAttribute('aria-disabled', 'true')
    expect(add).toHaveAttribute('title', 'Adding records is coming soon.')
    await fireEvent.click(add)
    expect(view.emitted('create')).toBeUndefined()
    await fireEvent.click(within(root).getAllByRole('button', { name: /^Actions for / })[0]!)
    const edit = await screen.findByRole('menuitem', { name: /^Edit/ })
    expect(edit).toHaveAttribute('aria-disabled', 'true')
    expect(edit).toHaveAttribute('title', 'Editing records is coming soon.')
    await fireEvent.click(edit)
    expect(view.emitted('row-action')).toBeUndefined()
  })

  it('shows the empty state for no records and the alert for an error', async () => {
    const view = render(DetailDnsZone, { props: { tab: 'records', zone: sampleZone, records: [] } })
    await waitFor(() => expect(view.container.textContent).toContain('No records yet'))
    await fireEvent.click(buttonByText('Import zone file', view.container as HTMLElement))
    expect(view.emitted<unknown[]>('import')).toHaveLength(1)
    await view.rerender({
      tab: 'records',
      zone: sampleZone,
      records: [],
      error: 'Could not load the records.'
    })
    expect(view.container.textContent).toContain('Could not load the records.')
    expect(view.container.textContent).not.toContain('No records yet')
  })

  it('emits submit with the edited settings instead of faking a save', async () => {
    const view = render(DetailDnsZone, { props: { zone: sampleZone } })
    await fireEvent.update(view.getByRole('textbox', { name: 'Name' }), 'edge-zone')
    await fireEvent.click(await view.findByRole('button', { name: 'Save' }))
    expect(view.emitted<unknown[]>('submit')?.[0]?.[1]).toEqual({
      name: 'edge-zone',
      domain: 'example.com',
      dnssec: true,
      active: true
    })
  })

  it('moves focus to the first invalid field when a save fails', async () => {
    const view = render(DetailDnsZone, { props: { zone: sampleZone } })
    const name = view.getByRole('textbox', { name: 'Name' })
    await fireEvent.update(name, '')
    const save = await view.findByRole('button', { name: 'Save' })
    save.focus()
    await fireEvent.click(save)
    await waitFor(() => expect(document.activeElement).toBe(name))
    save.focus()
    await fireEvent.keyDown(save, { key: 's', ctrlKey: true })
    await waitFor(() => expect(document.activeElement).toBe(name))
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('sets the DNSSEC values beside their title, stacking only on narrow rows', () => {
    const view = render(DetailDnsZone, { props: { zone: sampleZone } })
    for (const name of ['Key tag', 'Algorithm', 'Digest type', 'Digest']) {
      const row = view.getByRole('textbox', { name }).closest('[data-row-variant]')
      expect(row?.getAttribute('data-row-variant')).toBe('field')
      expect(row?.hasAttribute('data-stackable')).toBe(true)
    }
  })

  it('sizes each copy button to its large field', () => {
    const view = render(DetailDnsZone, { props: { zone: sampleZone } })
    for (const name of ['Copy Key tag', 'Copy Digest', 'Copy nameserver 1']) {
      expect(view.getByRole('button', { name }).getAttribute('data-size')).toBe('large')
    }
  })

  it('says the zone was not found when it gets none, with no sample data', () => {
    const view = render(DetailDnsZone)
    expect(view.container.textContent).toContain('Zone not found')
    expect(view.queryByRole('tab')).toBeNull()
    expect(view.container.textContent).not.toContain('main-zone')
  })

  it('keeps the tabs and loads or fails Main settings while it has no zone', async () => {
    const view = render(DetailDnsZone, { props: { loading: true } })
    expect(view.getByRole('tab', { name: 'Records' })).toBeTruthy()
    expect(view.queryByRole('textbox', { name: 'Name' })).toBeNull()
    await view.rerender({ loading: false, error: 'Could not load the zone.' })
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('opens the import drawer blank, with nothing ready', async () => {
    render(ImportZoneFileDrawer, { props: { open: true, records: [] } })
    const drawer = await screen.findByRole('dialog', { name: 'Import zone file' })
    expect(within(drawer).getByText('No records to preview')).toBeTruthy()
    expect(within(drawer).getByRole('button', { name: 'Import 0 records' })).toBeDisabled()
  })

  it('offers table preferences instead of a hand-made columns popover', () => {
    const view = render(Records)
    expect(view.getByRole('button', { name: 'Preferences' })).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Columns' })).toBeNull()
  })
})

describe('detail-dns-zone zone file', () => {
  const parse = (...lines: string[]) => parseZoneFile(lines.join('\n'), DNS_ZONE_COPY).lines

  it('joins the strings of a TXT record that spans lines in parentheses', () => {
    const lines = parse(
      'default._domainkey IN TXT ( "v=DKIM1; k=rsa; " ; key',
      '    "p=MIIBIjANBg" )  ; end',
      'www 300 IN A 192.0.2.7'
    )
    expect(lines).toHaveLength(2)
    expect(lines[0]).toMatchObject({
      line: 1,
      name: 'default._domainkey',
      type: 'TXT',
      status: 'ready',
      value: 'v=DKIM1; k=rsa; p=MIIBIjANBg'
    })
    expect(lines[1]).toMatchObject({ line: 3, name: 'www', value: '192.0.2.7', status: 'ready' })
  })

  it('keeps parentheses, spaces and escaped quotes inside a quoted value', () => {
    const lines = parse('note IN TXT "open (  \\"now\\""', 'www IN A 192.0.2.7')
    expect(lines.map((line) => line.value)).toEqual(['open (  "now"', '192.0.2.7'])
  })

  it('reads an escaped semicolon of an unquoted value', () => {
    expect(parse('key IN TXT v=DKIM1\\;p=MIIB ; note')[0]).toMatchObject({
      value: 'v=DKIM1;p=MIIB',
      status: 'ready'
    })
  })

  it('reads a multi-line SOA as one skipped line and the owner of the lines after it', () => {
    const lines = parse(
      '@ IN SOA ns1.example.com. admin.example.com. (',
      '  2026111201 ; serial (today)',
      '  7200 3600 1209600 3600 )',
      '  IN MX 10 mail.example.com.'
    )
    expect(lines).toHaveLength(2)
    expect(lines[0]).toMatchObject({ line: 1, type: 'SOA', status: 'skipped' })
    expect(lines[1]).toMatchObject({ line: 4, name: '@', type: 'MX', status: 'ready' })
  })

  it('marks a parenthesis that never closes as an error', () => {
    const lines = parse('key IN TXT ( "v=DKIM1; "', '  "p=MIIB"')
    expect(lines).toHaveLength(1)
    expect(lines[0]).toMatchObject({
      line: 1,
      status: 'error',
      reason: DNS_ZONE_COPY.reasonUnclosed
    })
  })
})

describe('detail-dns-zone#ImportZoneFile', () => {
  it('previews each line with its status and reason', async () => {
    render(ImportZoneFile)
    const drawer = await screen.findByRole('dialog', { name: 'Import zone file' })
    expect(within(drawer).getByRole('status').textContent).toMatch(/5 ready, 3 skipped,\s*1 error/)
    expect(within(drawer).getByText('192.0.2.300 is not an IPv4 address.')).toBeTruthy()
    expect(within(drawer).getByText('HINFO records are not supported.')).toBeTruthy()
    expect(within(drawer).getByText('The zone keeps its own SOA.')).toBeTruthy()
    await expectNoA11yViolations(drawer)
  })

  it('reparses pasted text and imports only the ready lines', async () => {
    render(ImportZoneFile)
    const drawer = await screen.findByRole('dialog', { name: 'Import zone file' })
    const text = within(drawer).getByRole('textbox', { name: 'Or paste it' })
    expect(text.hasAttribute('data-monospace')).toBe(true)
    await fireEvent.update(text, 'www 300 IN A 192.0.2.7\nbad IN A nowhere')
    expect(within(drawer).getByRole('status').textContent).toMatch(/5 ready, 3 skipped,\s*1 error/)
    await waitFor(() =>
      expect(within(drawer).getByRole('status').textContent).toMatch(
        /1 ready, 0 skipped,\s*1 error/
      )
    )
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Import 1 record' }))
    await waitFor(
      () => expect(screen.getByText('Imported 1 record from the pasted zone file.')).toBeTruthy(),
      wait
    )
    expect(screen.getAllByText(/1 line was left out/).length).toBeGreaterThan(0)
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Import zone file' })).toBeNull()
    )
  })

  it('gives imported records ids no record of the zone holds', async () => {
    const record = {
      id: '424002',
      name: 'docs',
      type: 'A',
      value: '192.0.2.9',
      ttl: 300,
      policy: 'simple',
      weight: null,
      description: ''
    }
    const view = render(ImportZoneFileDrawer, {
      props: { open: true, records: [record], defaultText: sampleZoneFile }
    })
    const drawer = await screen.findByRole('dialog', { name: 'Import zone file' })
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Import 5 records' }))
    const [rows] = view.emitted<[{ id: string }[]]>('update:records')[0]!
    expect(rows).toHaveLength(6)
    expect(new Set(rows.map((row) => row.id)).size).toBe(6)
  })

  it('rewords its tabs, settings and records through labels', () => {
    const view = render(DetailDnsZone, {
      props: {
        zone: sampleZone,
        labels: {
          tabMainSettings: 'Configurações',
          generalLabel: 'Geral',
          addRecord: 'Novo registro'
        }
      }
    })
    expect(view.getByRole('tab', { name: 'Configurações' })).toBeTruthy()
    expect(view.container.textContent).toContain('Geral')
    expect(view.getByRole('tab', { name: 'Records' })).toBeTruthy()
  })
})
