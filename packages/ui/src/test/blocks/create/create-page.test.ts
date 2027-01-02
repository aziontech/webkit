import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { type Component, createApp, nextTick } from 'vue'

import SinglePageCreate from '../../../../blocks/create/create-page/create-page.vue'
import CreateOrganizationForm from '../../../../blocks/create/create-page/parts/create-organization-form.vue'
import CreatePurgeForm from '../../../../blocks/create/create-page/parts/create-purge-form.vue'
import CreateServiceForm from '../../../../blocks/create/create-page/parts/create-service-form.vue'
import CreateZoneForm from '../../../../blocks/create/create-page/parts/create-zone-form.vue'
import { sampleZoneValues } from '../../../../blocks/create/create-page/sample'
import CreateOrganization from '../../../../blocks/create/create-page/variants/create-organization.vue'
import CreatePurge from '../../../../blocks/create/create-page/variants/create-purge.vue'
import CreateService from '../../../../blocks/create/create-page/variants/create-service.vue'
import CreateZone from '../../../../blocks/create/create-page/variants/create-zone.vue'
import { expectNoA11yViolations } from '../../axe'
import { pasteEvent } from '../../paste-event'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const wait = { timeout: 4000 }

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})

const recordRows = () =>
  within(screen.getByRole('list', { name: 'Imported records' })).queryAllByRole('listitem')
const zoneProps = { defaultValues: sampleZoneValues }

describe('create-page', () => {
  it('links the brand and the Domains crumb to homeHref and listHref', () => {
    const defaults = render(SinglePageCreate)
    expect(defaults.getByRole('link', { name: 'Azion home' }).getAttribute('href')).toBe('/home')
    expect(defaults.getByRole('link', { name: 'Domains' }).getAttribute('href')).toBe('/domains')
    defaults.unmount()

    const view = render(SinglePageCreate, {
      props: { homeHref: '/console', listHref: '/dns/zones' }
    })
    expect(view.getByRole('link', { name: 'Azion home' }).getAttribute('href')).toBe('/console')
    expect(view.getByRole('link', { name: 'Domains' }).getAttribute('href')).toBe('/dns/zones')
  })

  it('emits account when the account avatar is clicked', async () => {
    const view = render(SinglePageCreate)
    await fireEvent.click(view.getByRole('button', { name: /Account settings/ }))
    expect(view.emitted<unknown[]>('account')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('renames its title, fields and save through labels', () => {
    const view = render(SinglePageCreate, {
      props: {
        labels: { createDomain: 'Criar domínio', domainName: 'Nome do domínio', save: 'Salvar' }
      }
    })
    expect(view.getByRole('heading', { name: 'Criar domínio' })).toBeTruthy()
    expect(view.getByRole('textbox', { name: 'Nome do domínio' })).toBeTruthy()
    expect(view.getByRole('button', { name: /Salvar/ })).toBeTruthy()
    expect(view.getByRole('textbox', { name: 'Name' })).toBeTruthy()
  })

  it('emits submit with the trimmed values, and offers no inert Import', async () => {
    const view = render(SinglePageCreate)
    expect(screen.queryByRole('button', { name: 'Import' })).toBeNull()
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), ' acme-domain ')
    await fireEvent.update(screen.getByRole('textbox', { name: 'Domain name' }), 'example.com')
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    const [event, values] = view.emitted<unknown[]>('submit')?.[0] ?? []
    expect(event).toBeInstanceOf(Event)
    expect(values).toEqual({
      name: 'acme-domain',
      domain: 'example.com',
      dnssec: false,
      active: true,
      tags: []
    })
  })

  it('starts from the values it is given, locks while loading and shows the error', async () => {
    const view = render(SinglePageCreate, {
      props: { defaultValues: { name: 'docs-site', domain: 'example.org' }, loading: true }
    })
    expect((screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement).value).toBe(
      'docs-site'
    )
    const save = screen.getByRole('button', { name: 'Save' })
    expect(save.getAttribute('aria-busy')).toBe('true')
    await fireEvent.click(save)
    expect(view.emitted<unknown[]>('submit')).toBeUndefined()
    await view.rerender({ loading: false, error: 'The service did not answer.' })
    await waitFor(() => expect(screen.getByText('The service did not answer.')).toBeTruthy(), wait)
  })

  it('moves focus to the first invalid field after a failed Save', async () => {
    render(SinglePageCreate)
    const save = screen.getByRole('button', { name: 'Save' })
    save.focus()
    await userEvent.click(save)
    const name = screen.getByRole('textbox', { name: 'Name' })
    await waitFor(() => expect(document.activeElement).toBe(name), wait)
    expect(name.getAttribute('aria-invalid')).toBe('true')
  })

  it('reports a failed create inline with Try again and announces a repeated failure again', async () => {
    const view = render(SinglePageCreate, {
      props: { defaultValues: { name: 'docs-site', domain: 'example.org' } }
    })
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: 'The service did not answer.' })
    const outcome = async () =>
      (await screen.findByText('The service did not answer.')).closest(
        '[role="alert"]'
      ) as HTMLElement
    const first = await outcome()
    expect(first.textContent).toContain('Could not create the domain.')
    const name = screen.getByRole('textbox', { name: 'Name' })
    expect(first.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await userEvent.click(within(first).getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('submit')).toHaveLength(1)
    await view.rerender({ loading: true })
    await view.rerender({ loading: false })
    const second = await outcome()
    expect(second).not.toBe(first)
    expect(first.isConnected).toBe(false)
  })

  it('leaves at once on Cancel while the form is clean', async () => {
    const view = render(SinglePageCreate)
    await fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('asks before Cancel or Back discards typed input, and keeps it on Keep editing', async () => {
    const view = render(SinglePageCreate)
    const name = screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement
    await fireEvent.update(name, 'acme-domain')
    await fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    const confirm = await screen.findByRole('alertdialog')
    expect(confirm.textContent).toContain('Unsaved changes')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull(), wait)
    expect(view.emitted('cancel')).toBeUndefined()
    expect(name.value).toBe('acme-domain')
    await fireEvent.click(screen.getByRole('button', { name: 'Back to domains' }))
    const again = await screen.findByRole('alertdialog')
    await fireEvent.click(within(again).getByRole('button', { name: 'Discard changes' }))
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
  })

  it('leaves at once on Escape while the form is clean, like Cancel', async () => {
    const view = render(SinglePageCreate)
    screen.getByRole('textbox', { name: 'Name' }).focus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
    const [event] = view.emitted<unknown[]>('cancel')?.[0] ?? []
    expect(event).toBeInstanceOf(KeyboardEvent)
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('asks before Escape discards typed input; Escape on the alert keeps editing', async () => {
    const view = render(SinglePageCreate)
    const name = screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement
    await fireEvent.update(name, 'acme-domain')
    name.focus()
    await userEvent.keyboard('{Escape}')
    const confirm = await screen.findByRole('alertdialog')
    expect(confirm.textContent).toContain('Unsaved changes')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull(), wait)
    expect(view.emitted('cancel')).toBeUndefined()
    expect(name.value).toBe('acme-domain')
    await userEvent.keyboard('{Escape}')
    const again = await screen.findByRole('alertdialog')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(again.isConnected && again.checkVisibility()).toBe(false), wait)
    expect(view.emitted('cancel')).toBeUndefined()
    await userEvent.keyboard('{Escape}')
    const last = await screen.findByRole('alertdialog')
    await fireEvent.click(within(last).getByRole('button', { name: 'Discard changes' }))
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
  })

  it('stays inert on Escape while a create request is in flight', async () => {
    const view = render(SinglePageCreate, { props: { loading: true } })
    await userEvent.keyboard('{Escape}')
    expect(view.emitted('cancel')).toBeUndefined()
  })

  it.each([
    ['CreateService', CreateService],
    ['CreatePurge', CreatePurge],
    ['CreateOrganization', CreateOrganization]
  ])('puts every card choice of %s under its row copy at the full measure', (_, page) => {
    const { container } = render(page as Component)
    const rows = Array.from(
      container.querySelectorAll<HTMLElement>('[data-testid="settings-row"]')
    ).filter((row) => row.querySelector('[role="radiogroup"][data-variant="card"]'))
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) expect(row.getAttribute('data-row-variant')).toBe('stacked')
  })

  it('gives Create service a page heading and one h2 per group', () => {
    render(CreateService)
    expect(screen.getByRole('heading', { level: 1, name: 'Create service' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 2, name: 'General' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Back to services' })).toBeTruthy()
  })

  it('sets the purge list in the monospace face through the Textarea prop', () => {
    render(CreatePurge)
    const list = screen.getByRole('textbox', { name: /list$/ })
    expect(list.closest('[data-monospace]')).toBeTruthy()
  })

  it('purges the cache layer only, so it offers no layer choice and every purge type', () => {
    render(CreatePurge)
    expect(screen.queryByRole('radiogroup', { name: 'Layer' })).toBeNull()
    expect(screen.queryByText(/Tiered Cache/)).toBeNull()
    const types = screen.getByRole('radiogroup', { name: 'Purge type' })
    const radios = within(types).getAllByRole('radio') as HTMLInputElement[]
    expect(radios.map((radio) => radio.value)).toEqual(['cachekey', 'url', 'wildcard'])
    expect(radios.every((radio) => !radio.disabled)).toBe(true)
  })
})

describe('create-page with its own fields', () => {
  it('frames the fields of the slot, validates them through validate, and emits create', async () => {
    const values = { label: '' }
    let valid = false
    const view = render(SinglePageCreate, {
      props: {
        title: 'Create bucket',
        description: 'A bucket holds the objects of an application.',
        breadcrumb: [{ label: 'Buckets', href: '/buckets' }, { label: 'Create bucket' }],
        backLabel: 'Back to buckets',
        values,
        validate: () => valid
      },
      slots: {
        default: '<label>Bucket name<input data-testid="bucket-name" /></label>'
      }
    })
    expect(screen.getByRole('heading', { name: 'Create bucket' })).toBeTruthy()
    expect(screen.getByText('A bucket holds the objects of an application.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Buckets' }).getAttribute('href')).toBe('/buckets')
    expect(screen.getByRole('button', { name: 'Back to buckets' })).toBeTruthy()
    expect(screen.queryByRole('textbox', { name: 'Domain name' })).toBeNull()
    expect(screen.getByTestId('bucket-name')).toBeTruthy()
    const save = screen
      .getAllByRole('button')
      .find((button) => button.textContent?.trim().startsWith('Save'))!
    await fireEvent.click(save)
    expect(view.emitted('create')).toBeUndefined()
    valid = true
    await fireEvent.click(save)
    await waitFor(() => expect(view.emitted('create')).toHaveLength(1))
    expect(view.emitted<unknown[]>('create')?.[0]?.[0]).toBeInstanceOf(Event)
    expect(view.emitted('submit')).toBeUndefined()
  })
})

describe('create-page#CreateZone', () => {
  it('lists the imported records with Import in the bar, without axe findings', async () => {
    const view = render(CreateZone)
    expect(screen.getByRole('heading', { name: 'Create zone' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Import' })).toBeTruthy()
    expect(recordRows()).toHaveLength(5)
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('removes one record and discards the rest of the import', async () => {
    render(CreateZone)
    await fireEvent.click(screen.getByRole('button', { name: 'Remove CNAME record www' }))
    expect(recordRows()).toHaveLength(4)
    await fireEvent.click(screen.getByRole('button', { name: 'Discard import' }))
    expect(screen.queryByRole('heading', { name: 'Records' })).toBeNull()
    await waitFor(() => expect(screen.getByText('4 imported records discarded.')).toBeTruthy())
  })

  it('offers Undo after a Remove and after Discard import, and puts the records back', async () => {
    render(CreateZone)
    await fireEvent.click(screen.getByRole('button', { name: 'Remove CNAME record www' }))
    expect(recordRows()).toHaveLength(4)
    const removed = (await screen.findByText('CNAME record www removed.', {}, wait)).closest(
      '[data-toast-id]'
    ) as HTMLElement
    await fireEvent.click(within(removed).getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(recordRows()).toHaveLength(5))
    await fireEvent.click(screen.getByRole('button', { name: 'Discard import' }))
    expect(screen.queryByRole('list', { name: 'Imported records' })).toBeNull()
    const discarded = (await screen.findByText('5 imported records discarded.', {}, wait)).closest(
      '[data-toast-id]'
    ) as HTMLElement
    await fireEvent.click(within(discarded).getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(recordRows()).toHaveLength(5))
  })

  it('reads a zone file pasted into Domain name and skips the SOA and nameservers', async () => {
    render(CreateZone)
    await fireEvent.click(screen.getByRole('button', { name: 'Discard import' }))
    const domain = screen.getByRole('textbox', { name: 'Domain name' })
    const clipboardData = new DataTransfer()
    clipboardData.setData(
      'text/plain',
      [
        '$ORIGIN example.org.',
        '$TTL 600',
        '@ IN SOA ns1.example.org. admin.example.org. 1 7200 3600 1209600 600',
        '@ IN NS ns1.example.org.',
        'www IN CNAME example.org.',
        'shop 300 IN A 203.0.113.7'
      ].join('\n')
    )
    domain.dispatchEvent(pasteEvent(clipboardData))
    await nextTick()
    expect(recordRows()).toHaveLength(2)
    expect(screen.getByText(/203\.0\.113\.7/)).toBeTruthy()
    await waitFor(() =>
      expect(screen.getByText('Imported 2 records from the pasted zone file.')).toBeTruthy()
    )
  })
})

describe('create-page zone import', () => {
  const pasteZone = async (lines: string[]) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', lines.join('\n'))
    screen.getByRole('textbox', { name: 'Domain name' }).dispatchEvent(pasteEvent(clipboardData))
    await nextTick()
  }

  it('starts blank, and reads quotes, TTL units, owner-less lines and groups', async () => {
    const view = render(CreateZoneForm)
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Name' }).value).toBe('')
    expect(screen.queryByRole('list', { name: 'Imported records' })).toBeNull()
    await pasteZone([
      '$ORIGIN example.org.',
      '$TTL 1h',
      'app IN SOA ns1.example.org. admin.example.org. (',
      '  1 ; serial',
      '  7200 3600 1209600 600 )',
      '    IN NS ns1.example.org.',
      '    IN A 192.0.2.4 ; web',
      '    1h30m IN A 192.0.2.5',
      'edge IN HTTPS 1 . alpn=h2',
      '    300 IN A 192.0.2.6',
      '_dmarc IN TXT "v=DMARC1;  p=reject" ; policy',
      'mail._domainkey 2d TXT ( "v=DKIM1; k=rsa; "',
      '  "p=MIIB" )'
    ])
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    const [, values] = view.emitted('submit')?.[0] as [Event, { records: unknown }]
    expect(values.records).toEqual([
      { name: 'app', type: 'A', value: '192.0.2.4', ttl: 3600 },
      { name: 'app', type: 'A', value: '192.0.2.5', ttl: 5400 },
      { name: 'edge', type: 'A', value: '192.0.2.6', ttl: 300 },
      { name: '_dmarc', type: 'TXT', value: '"v=DMARC1;  p=reject"', ttl: 3600 },
      {
        name: 'mail._domainkey',
        type: 'TXT',
        value: '"v=DKIM1; k=rsa; " "p=MIIB"',
        ttl: 172_800
      }
    ])
  })

  it('keeps a later import when Undo puts back a removed record or a discarded import', async () => {
    render(CreateZoneForm, { props: zoneProps })
    const undo = async (message: string) => {
      const note = (await screen.findByText(message, {}, wait)).closest(
        '[data-toast-id]'
      ) as HTMLElement
      await fireEvent.click(within(note).getByRole('button', { name: 'Undo' }))
    }
    await fireEvent.click(screen.getByRole('button', { name: 'Remove CNAME record www' }))
    await pasteZone(['shop IN A 203.0.113.7', 'cart IN A 203.0.113.8'])
    expect(recordRows()).toHaveLength(6)
    await undo('CNAME record www removed.')
    await waitFor(() => expect(recordRows()).toHaveLength(7))
    expect(recordRows()[1]?.textContent).toContain('www')
    await fireEvent.click(screen.getByRole('button', { name: 'Discard import' }))
    await pasteZone(['shop IN A 203.0.113.7', 'blog IN A 203.0.113.9'])
    await undo('7 imported records discarded.')
    await waitFor(() => expect(recordRows()).toHaveLength(8))
    expect(recordRows()[7]?.textContent).toContain('blog')
  })
})

describe('create-page#CreateOrganization', () => {
  it('renders General, Owner, First workspace and Advanced without axe findings', async () => {
    const view = render(CreateOrganization)
    for (const name of ['General', 'Owner', 'First workspace', 'Advanced'])
      expect(screen.getByRole('heading', { name: new RegExp(name) })).toBeTruthy()
    expect(screen.getByText('jane.doe@example.com')).toBeTruthy()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('previews the chosen mark with the typed name', async () => {
    render(CreateOrganization)
    const preview = screen.getByTestId('create-organization__preview')
    expect(preview.textContent).toContain('New organization')
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), 'Northwind Studio')
    expect(preview.textContent).toContain('Northwind Studio')
    const fill = () => preview.querySelector<SVGRectElement>('rect')?.style.fill ?? ''
    await waitFor(() => expect(fill()).toMatch(/--(primary|warning|brand-blue)\b/), wait)
    await fireEvent.click(screen.getByRole('radio', { name: 'Green mark' }))
    await waitFor(() => expect(fill()).toMatch(/--success/), wait)
  })

  it('flags an empty name and a name already in use only after submit', async () => {
    render(CreateOrganization)
    const name = screen.getByRole('textbox', { name: 'Name' })
    expect(screen.queryByText('This field is required.')).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    const message = screen.getByText('This field is required.')
    expect(name.getAttribute('aria-describedby')).toContain(message.closest('[id]')?.id)
    expect(name.getAttribute('aria-invalid')).toBe('true')
    await fireEvent.update(name, 'acme inc.')
    expect(screen.queryByText('This field is required.')).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('You already belong to an organization with this name.')).toBeTruthy()
  })

  it('ties the HTTP ports message to its MultiSelect through the Field', async () => {
    render(CreateService)
    const ports = screen.getByRole('combobox', { name: 'HTTP ports' })
    await userEvent.click(ports)
    await userEvent.click(await waitFor(() => screen.getByRole('option', { name: /^80, default/ })))
    await userEvent.keyboard('{Escape}')
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    const message = await waitFor(() => screen.getByText('Select at least one HTTP port.'))
    expect(ports.getAttribute('aria-invalid')).toBe('true')
    expect(ports.getAttribute('aria-describedby')).toContain(message.closest('[id]')?.id)
  })

  it('closes an open Select on Escape without leaving the page', async () => {
    render(CreateOrganization)
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), 'Northwind Studio')
    await fireEvent.click(screen.getByRole('button', { name: /Advanced/ }))
    const trigger = await screen.findByRole('combobox', { name: 'Company size' })
    await userEvent.click(trigger)
    await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'), wait)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'), wait)
    expect(screen.queryByRole('alertdialog')).toBeNull()
    await userEvent.keyboard('{Escape}')
    expect(await screen.findByRole('alertdialog')).toBeTruthy()
  })

  it('creates the organization and confirms it in a toast', async () => {
    render(CreateOrganization)
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), 'Northwind Studio')
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.getByText('Northwind Studio created.')).toBeTruthy(), wait)
  })
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)

const mountAttached = (component: Component, props: Record<string, unknown> = {}) => {
  const host = document.body.appendChild(document.createElement('div'))
  const app = createApp(component, props)
  app.mount(host)
  return () => {
    app.unmount()
    host.remove()
  }
}

const pressSubmitShortcut = (target: Element) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      metaKey: apple,
      ctrlKey: !apple,
      bubbles: true,
      cancelable: true
    })
  )

describe('create-page keyboard', () => {
  it('opens with the cursor in Name and submits with Cmd or Ctrl Enter from a field', async () => {
    const onSubmit = vi.fn()
    const unmount = mountAttached(SinglePageCreate, { onSubmit })
    try {
      const name = screen.getByRole('textbox', { name: 'Name' })
      await waitFor(() => expect(document.activeElement).toBe(name), wait)
      const save = screen.getByRole('button', { name: 'Save' })
      expect(save.getAttribute('aria-keyshortcuts')).toBe(
        'Meta+Enter Control+Enter Meta+S Control+S'
      )
      await fireEvent.update(name, 'acme-domain')
      await fireEvent.update(screen.getByRole('textbox', { name: 'Domain name' }), 'example.com')
      pressSubmitShortcut(name)
      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1), wait)
      const [event, values] = onSubmit.mock.calls[0] ?? []
      expect(event).toBeInstanceOf(Event)
      expect(values).toEqual({
        name: 'acme-domain',
        domain: 'example.com',
        dnssec: false,
        active: true,
        tags: []
      })
    } finally {
      unmount()
    }
  })

  it('submits with Cmd or Ctrl S too, without the browser save dialog', async () => {
    const onSubmit = vi.fn()
    const unmount = mountAttached(SinglePageCreate, { onSubmit })
    try {
      const name = screen.getByRole('textbox', { name: 'Name' })
      await waitFor(() => expect(document.activeElement).toBe(name), wait)
      await fireEvent.update(name, 'acme-domain')
      await fireEvent.update(screen.getByRole('textbox', { name: 'Domain name' }), 'example.com')
      const save = new KeyboardEvent('keydown', {
        key: 's',
        metaKey: apple,
        ctrlKey: !apple,
        bubbles: true,
        cancelable: true
      })
      name.dispatchEvent(save)
      expect(save.defaultPrevented).toBe(true)
      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1), wait)
    } finally {
      unmount()
    }
  })

  it('ignores the shortcut while the create request is in flight', async () => {
    const view = render(SinglePageCreate, {
      props: { defaultValues: { name: 'acme-domain', domain: 'example.com' }, loading: true }
    })
    pressSubmitShortcut(document.body)
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('opens CreateService and CreateZone in Name', async () => {
    for (const page of [CreateService, CreateZone]) {
      const unmount = mountAttached(page)
      try {
        await waitFor(
          () => expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Name' })),
          wait
        )
      } finally {
        unmount()
      }
    }
  })

  it('opens CreatePurge on the chosen purge type; Enter in the list adds a line, the shortcut purges', async () => {
    const unmount = mountAttached(CreatePurge)
    try {
      await waitFor(() => {
        const active = document.activeElement as HTMLInputElement | null
        expect(active?.name).toBe('purge-type')
        expect(active?.checked).toBe(true)
      }, wait)
      const purge = screen.getByRole('button', { name: 'Purge' })
      expect(purge.getAttribute('aria-keyshortcuts')).toBe(
        'Meta+Enter Control+Enter Meta+S Control+S'
      )
      const list = screen.getByRole('textbox', { name: /list$/ }) as HTMLTextAreaElement
      await userEvent.click(list)
      await userEvent.keyboard('example.com/a{Enter}example.com/b')
      expect(list.value).toBe('example.com/a\nexample.com/b')
      expect(purge.getAttribute('aria-busy')).not.toBe('true')
      pressSubmitShortcut(list)
      await waitFor(() => expect(purge.getAttribute('aria-busy')).toBe('true'), wait)
      await waitFor(
        () => expect(screen.getByText('Purge started for 2 entries.')).toBeTruthy(),
        wait
      )
    } finally {
      unmount()
    }
  })

  it('creates the organization with the shortcut', async () => {
    const unmount = mountAttached(CreateOrganization)
    try {
      const name = screen.getByRole('textbox', { name: 'Name' })
      await waitFor(() => expect(document.activeElement).toBe(name), wait)
      await fireEvent.update(name, 'Northwind Studio')
      pressSubmitShortcut(name)
      await waitFor(() => expect(screen.getByText('Northwind Studio created.')).toBeTruthy(), wait)
    } finally {
      unmount()
    }
  })
})

describe('create-page form parts data contract', () => {
  const settle = () => new Promise((resolve) => setTimeout(resolve, 1100))

  it('hands a valid purge to the app and claims nothing itself', async () => {
    const view = render(CreatePurgeForm)
    await fireEvent.update(
      screen.getByRole('textbox', { name: /list$/ }),
      'example.com/a\nexample.com/b'
    )
    await fireEvent.click(screen.getByRole('button', { name: 'Purge' }))
    const [[event, values]] = view.emitted('submit') as [[Event, unknown]]
    expect(event).toBeInstanceOf(Event)
    expect(values).toEqual({
      layer: 'cache',
      type: 'url',
      arguments: ['example.com/a', 'example.com/b']
    })
    await settle()
    expect(screen.queryByText(/Purge started/)).toBeNull()
    expect(screen.getByRole('button', { name: 'Purge' }).getAttribute('aria-busy')).not.toBe('true')
  })

  it('emits the zone, the organization and the service with their values', async () => {
    const zone = render(CreateZoneForm, { props: zoneProps })
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    const [, zoneValues] = (
      zone.emitted('submit') as [[Event, { domain: string; records: unknown[] }]]
    )[0]
    expect(zoneValues.domain).toBe('example.com')
    expect(zoneValues.records).toHaveLength(5)
    zone.unmount()

    const organization = render(CreateOrganizationForm)
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), 'Northwind Studio')
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect((organization.emitted('submit') as [[Event, { name: string }]])[0][1].name).toBe(
      'Northwind Studio'
    )
    organization.unmount()

    const service = render(CreateServiceForm)
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), 'web-app')
    await fireEvent.update(screen.getByRole('textbox', { name: 'Address' }), 'origin.example.com')
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    const [, serviceValues] = (service.emitted('submit') as [[Event, Record<string, unknown>]])[0]
    expect(serviceValues).toMatchObject({ name: 'web-app', address: 'origin.example.com' })
    await settle()
    expect(screen.queryByText('web-app created.')).toBeNull()
  })

  it('locks on loading and shows the error the app passes, with Try again', async () => {
    const view = render(CreatePurgeForm, { props: { loading: true } })
    expect(screen.getByRole('button', { name: 'Purge' }).getAttribute('aria-busy')).toBe('true')
    await view.rerender({ loading: false, error: 'The purge queue is full.' })
    const alert = (await screen.findByText('The purge queue is full.')).closest(
      '[data-testid="alert"]'
    ) as HTMLElement
    await fireEvent.update(screen.getByRole('textbox', { name: /list$/ }), 'example.com/a')
    await fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(view.emitted('submit')).toHaveLength(1)
  })

  it.each([
    ['zone', CreateZoneForm],
    ['purge', CreatePurgeForm],
    ['service', CreateServiceForm],
    ['organization', CreateOrganizationForm]
  ])('mounts the %s error again when a retry fails the same way', async (_name, form) => {
    const error = 'The service did not answer.'
    const view = render(form as Component, { props: { error } })
    const alertEl = () => view.getByText(error).closest('[data-testid="alert"]') as HTMLElement
    const first = alertEl()
    await view.rerender({ error, loading: true })
    await view.rerender({ error, loading: false })
    await waitFor(() => expect(first.isConnected).toBe(false), wait)
    expect(alertEl()).toBeTruthy()
  })

  it('refuses a service on HTTPS with no HTTPS port, and drops the message back on HTTP', async () => {
    const view = render(CreateServiceForm)
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), 'web-app')
    await fireEvent.update(screen.getByRole('textbox', { name: 'Address' }), 'origin.example.com')
    await userEvent.click(screen.getByRole('radio', { name: /^HTTP and HTTPS/ }))
    const ports = screen.getByRole('combobox', { name: 'HTTPS ports' })
    await userEvent.click(ports)
    await userEvent.click(await screen.findByRole('option', { name: /443/, selected: true }))
    await userEvent.keyboard('{Escape}')
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Select at least one HTTPS port.')).toBeTruthy()
    expect(view.emitted('submit')).toBeUndefined()
    await userEvent.click(screen.getByRole('radio', { name: /^HTTP support/ }))
    expect(screen.queryByText('Select at least one HTTPS port.')).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(view.emitted('submit')).toHaveLength(1)
  })

  it('emits cancel from Cancel when nothing was typed', async () => {
    const view = render(CreateOrganizationForm)
    await fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
  })
})

describe('create-page links', () => {
  it('points Home and the list crumb at the app routes it is given', () => {
    const zone = render(CreateZoneForm, { props: { homeHref: '/app', listHref: '/app/dns' } })
    expect(zone.container.querySelector('a[href="/app"]')).toBeTruthy()
    expect(zone.container.querySelector('a[href="/app/dns"]')).toBeTruthy()
    expect(zone.container.querySelector('a[href="/home"]')).toBeNull()
    zone.unmount()
    const service = render(CreateServiceForm, {
      props: { homeHref: '/app', listHref: '/app/services' }
    })
    expect(service.container.querySelector('a[href="/app"]')).toBeTruthy()
    expect(service.container.querySelector('a[href="/app/services"]')).toBeTruthy()
  })
})

describe('create-page with no data', () => {
  it('shows no sample zone, owner, organization or account', async () => {
    const page = render(SinglePageCreate)
    expect(page.container.innerHTML).not.toContain('name@example.com')
    page.unmount()
    const zone = render(CreateZoneForm)
    expect(screen.queryByRole('heading', { name: 'Records' })).toBeNull()
    zone.unmount()
    const organization = render(CreateOrganizationForm)
    expect(screen.queryByRole('heading', { name: 'Owner' })).toBeNull()
    expect(organization.container.textContent).not.toContain('Jane Doe')
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), 'Acme Inc.')
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(organization.emitted('submit')).toHaveLength(1)
  })
})
