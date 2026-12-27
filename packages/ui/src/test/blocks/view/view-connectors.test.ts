import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it, onTestFinished, vi } from 'vitest'

import {
  connectorErrors,
  connectorResource
} from '../../../../blocks/view/view-connectors/lib/connector-resource'
import ConnectorForm from '../../../../blocks/view/view-connectors/parts/connector-form.vue'
import { sampleConnector, sampleConnectors } from '../../../../blocks/view/view-connectors/sample'
import ConnectorsCreate from '../../../../blocks/view/view-connectors/variants/create.vue'
import ConnectorsEmpty from '../../../../blocks/view/view-connectors/variants/empty.vue'
import ConnectorsError from '../../../../blocks/view/view-connectors/variants/error.vue'
import ConnectorsLoading from '../../../../blocks/view/view-connectors/variants/loading.vue'
import ConnectorsSaveError from '../../../../blocks/view/view-connectors/variants/save-error.vue'
import ConnectorsSettings from '../../../../blocks/view/view-connectors/variants/settings.vue'
import ConnectorsSettingsLoading from '../../../../blocks/view/view-connectors/variants/settings-loading.vue'
import ConnectorsStorage from '../../../../blocks/view/view-connectors/variants/storage-settings.vue'
import ViewConnectors from '../../../../blocks/view/view-connectors/view-connectors.vue'
import { installLeaveGuard, type LeaveGuardHook } from '../../../composables/use-leave-guard'
import { expectNoA11yViolations } from '../../axe'

const viewConnectorsProps = { connectors: sampleConnectors }
const connectorFormProps = { connector: sampleConnector }

describe('view/view-connectors block', () => {
  it('lists the sample connectors with the labels of their API codes', async () => {
    const view = render(ViewConnectors, { props: viewConnectorsProps })
    await waitFor(() => expect(view.container.textContent).toContain('acme-store-origin'))
    const text = view.container.textContent ?? ''
    expect(text).toContain('Object Storage')
    expect(text).toContain('Live Ingest')
    expect(text).not.toContain('live_ingest')
    expect(view.container.querySelector('[data-block="view/view-connectors"]')).not.toBeNull()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('keeps the heading on loading and shows the error alert with Try again', async () => {
    const loading = render(ConnectorsLoading)
    expect(loading.container.querySelector('[aria-busy="true"]')).not.toBeNull()
    await expectNoA11yViolations(loading.container as HTMLElement)
    loading.unmount()
    const failed = render(ConnectorsError)
    expect(failed.container.textContent).toContain('Could not load the connectors.')
    await expectNoA11yViolations(failed.container as HTMLElement)
    failed.unmount()
    const view = render(ViewConnectors, { props: { error: 'The API answered 503.' } })
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('shows one Create connector in the empty card', async () => {
    const variant = render(ConnectorsEmpty)
    await waitFor(() => expect(variant.container.textContent).toContain('No connectors yet'))
    variant.unmount()
    const view = render(ViewConnectors, { props: { connectors: [] } })
    await waitFor(() => expect(view.container.textContent).toContain('No connectors yet'))
    await expectNoA11yViolations(view.container as HTMLElement)
    const creates = view.getAllByRole('button', { name: 'Create connector' })
    expect(creates).toHaveLength(1)
    await fireEvent.click(creates[0])
    expect(view.emitted('create')).toHaveLength(1)
  })

  it('confirms a delete with the connector name before it emits', async () => {
    const [row] = [
      {
        id: '9',
        name: 'checkout-origin',
        type: 'http' as const,
        status: 'active' as const,
        target: 'checkout.example.com',
        targets: ['checkout.example.com'],
        lastEditor: 'Jane Doe',
        modifiedAt: new Date(Date.UTC(2026, 10, 1))
      }
    ]
    const view = render(ViewConnectors, { props: { connectors: [row] } })
    await waitFor(() => expect(view.container.textContent).toContain('checkout-origin'))
    await fireEvent.click(view.getByRole('button', { name: /checkout-origin/ }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Delete' })))
    const dialog = await waitFor(() => view.getByRole('alertdialog'))
    expect(dialog.textContent).toContain(connectorResource.deleteConsequence)
  })

  it('flags an empty create form and emits submit only once it is valid', async () => {
    const view = render(ConnectorForm, { props: { mode: 'create' } })
    const form = view.container.querySelector('form')!
    await fireEvent.submit(form)
    await waitFor(() => expect(view.container.textContent).toContain('Enter a name.'))
    expect(view.emitted('submit')).toBeUndefined()
    await fireEvent.update(view.getByRole('textbox', { name: 'Name' }), 'checkout-origin')
    await fireEvent.update(
      view.getAllByRole('textbox', { name: /Address/ })[0],
      'checkout.example.com'
    )
    await fireEvent.submit(form)
    const submitted = view.emitted<[Event, typeof sampleConnector]>('submit')
    expect(submitted).toHaveLength(1)
    expect(submitted![0][1].name).toBe('checkout-origin')
    expect(submitted![0][1].addresses[0].address).toBe('checkout.example.com')
  })

  it('needs a primary address, a bucket for storage and an endpoint for Live Ingest', () => {
    const backups = sampleConnector.addresses.map((row) => ({ ...row, role: 'backup' as const }))
    expect(connectorErrors({ ...sampleConnector, addresses: backups }).addresses).toBeTruthy()
    expect(connectorErrors({ ...sampleConnector, type: 'storage', bucket: '' }).bucket).toBeTruthy()
    expect(connectorErrors({ ...sampleConnector, type: 'live_ingest' }).endpoint).toBeTruthy()
    expect(connectorErrors(sampleConnector)).toEqual({})
  })

  it('renders the create, settings, storage and failure states', async () => {
    const create = render(ConnectorsCreate)
    expect(create.getByRole('button', { name: 'Create connector' })).toBeTruthy()
    expect(create.getByRole('button', { name: 'Cancel' })).toBeTruthy()
    await expectNoA11yViolations(create.container as HTMLElement)
    create.unmount()
    const settings = render(ConnectorsSettings)
    expect(settings.container.textContent).toContain('acme-store-origin')
    expect(settings.queryByRole('button', { name: 'Discard' })).toBeNull()
    settings.unmount()
    const storage = render(ConnectorsStorage)
    expect(storage.container.textContent).toContain('Bucket')
    storage.unmount()
    const loading = render(ConnectorsSettingsLoading)
    const busy = loading.getByRole('status', { name: /^Loading / })
    expect(busy.getAttribute('aria-busy')).toBe('true')
    await expectNoA11yViolations(loading.container as HTMLElement)
    loading.unmount()
    const failed = render(ConnectorsSaveError)
    expect(failed.container.textContent).toContain('was not created')
  })

  it('replaces its copy through labels, in the list and the form', async () => {
    const view = render(ViewConnectors, {
      props: { connectors: [], labels: { title: 'Origens', createConnector: 'Criar conector' } }
    })
    await waitFor(() => expect(view.container.textContent).toContain('Origens'))
    expect(view.getByRole('button', { name: 'Criar conector' })).toBeTruthy()
    view.unmount()
    const form = render(ConnectorForm, {
      props: {
        mode: 'create',
        labels: { nameTitle: 'Nome', errorName: 'Informe um nome.' }
      }
    })
    await fireEvent.submit(form.container.querySelector('form')!)
    await waitFor(() => expect(form.container.textContent).toContain('Informe um nome.'))
    expect(form.getByRole('textbox', { name: 'Nome' })).toBeTruthy()
  })

  it('shows the save bar once a setting changes, and Discard restores it', async () => {
    const view = render(ConnectorForm, { props: connectorFormProps })
    const name = view.getByRole('textbox', { name: 'Name' }) as HTMLInputElement
    await fireEvent.update(name, 'renamed-origin')
    const discard = await waitFor(() => view.getByRole('button', { name: 'Discard' }))
    await fireEvent.click(discard)
    await waitFor(() => expect(name.value).toBe('acme-store-origin'))
  })

  it('asks before a route change leaves an edited connector', async () => {
    const hooks: LeaveGuardHook[] = []
    const uninstall = installLeaveGuard({ beforeEach: (hook: LeaveGuardHook) => hooks.push(hook) })
    try {
      const view = render(ConnectorForm, { props: connectorFormProps })
      const field = view.getByRole('textbox', { name: 'Name' }) as HTMLInputElement
      await fireEvent.update(field, 'renamed-origin')
      const leaving = hooks[0]!({ path: '/workloads' }, { path: '/current' })
      const ask = await waitFor(() => {
        const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
        expect(found).toBeTruthy()
        return found!
      })
      const keep = Array.from(ask.querySelectorAll('button')).find(
        (button) => button.textContent?.trim() === 'Keep editing'
      )!
      await fireEvent.click(keep)
      expect(await leaving).toBe(false)
      expect(field.value).toBe('renamed-origin')
    } finally {
      uninstall()
    }
  })
})

describe('view/view-connectors refresh (A9-B07-5)', () => {
  it('keeps the rows on screen while a refresh runs', async () => {
    const view = render(ViewConnectors, { props: { connectors: sampleConnectors } })
    const rows = () => view.container.querySelectorAll('[data-focus-row]').length
    await waitFor(() => expect(rows()).toBeGreaterThan(0))
    const before = rows()
    await view.rerender({ loading: true })
    expect(rows()).toBe(before)
  })
})

const catchCsv = () => {
  let blob: Blob | null = null
  const spies = [
    vi.spyOn(URL, 'createObjectURL').mockImplementation((value) => {
      blob = value as Blob
      return 'blob:test'
    }),
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {}),
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  ]
  onTestFinished(() => spies.forEach((spy) => spy.mockRestore()))
  return () =>
    waitFor(async () => {
      expect(blob).not.toBeNull()
      return blob!.text()
    })
}

describe('view/view-connectors labels (A9-B06-9)', () => {
  const live = sampleConnectors.find((item) => item.type === 'live_ingest')!
  const storage = sampleConnectors.find((item) => item.type === 'storage')!
  const http = sampleConnectors.find((item) => item.type === 'http')!

  it('matches free text against the labels a row shows, translated ones included', async () => {
    const view = render(ViewConnectors, {
      props: { connectors: [live, storage, http], defaultText: 'live ingest' }
    })
    await waitFor(() => expect(view.container.textContent).toContain(live.name))
    expect(view.container.querySelectorAll('[data-focus-row]')).toHaveLength(1)
    view.unmount()
    const translated = render(ViewConnectors, {
      props: {
        connectors: [
          { ...http, status: 'active' as const },
          { ...storage, status: 'inactive' as const }
        ],
        defaultText: 'desligado',
        labels: { statusInactive: 'Desligado' }
      }
    })
    await waitFor(() => expect(translated.container.textContent).toContain(storage.name))
    expect(translated.container.querySelectorAll('[data-focus-row]')).toHaveLength(1)
  })

  it.each(['client', 'fetch'])('writes the labels to the CSV in %s mode', async (mode) => {
    const csv = catchCsv()
    const props =
      mode === 'fetch'
        ? { fetch: () => Promise.resolve({ items: [live], total: 1 }) }
        : { connectors: [live] }
    const view = render(ViewConnectors, { props })
    await waitFor(() => expect(view.container.textContent).toContain(live.name))
    expect(view.container.textContent).toContain('Live Ingest')
    await fireEvent.click(view.getByRole('button', { name: /^Download/ }))
    const text = await csv()
    expect(text).toContain('Live Ingest')
    expect(text).not.toContain('live_ingest')
  })

  it('follows new labels on rows a fetch already returned', async () => {
    const items = [{ ...http, status: 'inactive' as const }]
    const view = render(ViewConnectors, {
      props: { fetch: () => Promise.resolve({ items, total: 1 }) }
    })
    await waitFor(() => expect(view.container.textContent).toContain(http.name))
    await view.rerender({ labels: { statusInactive: 'Desligado' } })
    await waitFor(() => expect(view.container.textContent).toContain('Desligado'))
  })
})

describe('view/view-connectors settings without a record (A9-B06-13)', () => {
  it.each([{ loading: true }, { error: 'The API answered 503.' }])(
    'never shows the sample with %o, and shows the connector once it arrives',
    async (state) => {
      const view = render(ConnectorForm, { props: state })
      expect(view.getByRole('heading', { level: 1 }).textContent?.trim()).toBe('Connector')
      expect(view.container.textContent).not.toContain(sampleConnector.name)
      expect(view.container.textContent).not.toContain('HTTP connector')
      await view.rerender({
        loading: false,
        error: '',
        connector: { ...sampleConnector, name: 'checkout-origin' }
      })
      expect(view.getByRole('heading', { level: 1 }).textContent?.trim()).toBe('checkout-origin')
      expect((view.getByRole('textbox', { name: 'Name' }) as HTMLInputElement).value).toBe(
        'checkout-origin'
      )
      expect(view.queryByRole('button', { name: 'Discard' })).toBeNull()
    }
  )
})

describe('view/view-connectors with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewConnectors)
    await waitFor(() => expect(view.container.textContent).toContain('No connectors yet'))
    expect(view.container.textContent).not.toContain('api-gateway')
  })

  it('opens a blank form for a left-out connector', () => {
    const view = render(ConnectorForm)
    expect(view.container.textContent).toContain('Connector')
    expect(view.container.textContent).not.toContain('1742108')
  })
})
