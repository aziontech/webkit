import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import CreateInDrawer from '../../../../blocks/create/create-drawer/create-drawer.vue'
import AddRecordDrawer from '../../../../blocks/create/create-drawer/parts/add-record-drawer.vue'
import CertificateDrawer from '../../../../blocks/create/create-drawer/parts/certificate-drawer.vue'
import CustomPagesPage from '../../../../blocks/create/create-drawer/parts/custom-pages-page.vue'
import FunctionInstanceDrawer from '../../../../blocks/create/create-drawer/parts/function-instance-drawer.vue'
import OriginsPage from '../../../../blocks/create/create-drawer/parts/origins-page.vue'
import {
  sampleCertificateValues,
  sampleDomainOptions,
  sampleFunctionInstances,
  sampleFunctions
} from '../../../../blocks/create/create-drawer/sample'
import Certificate from '../../../../blocks/create/create-drawer/variants/certificate.vue'
import CreateEnvironment from '../../../../blocks/create/create-drawer/variants/create-environment.vue'
import EditDomain from '../../../../blocks/create/create-drawer/variants/edit-domain.vue'
import FunctionInstance from '../../../../blocks/create/create-drawer/variants/function-instance.vue'
import InstanceError from '../../../../blocks/create/create-drawer/variants/instance-error.vue'
import InstanceLoading from '../../../../blocks/create/create-drawer/variants/instance-loading.vue'
import NestedDrawer from '../../../../blocks/create/create-drawer/variants/nested-drawer.vue'
import CreateInDrawerSaveFailed from '../../../../blocks/create/create-drawer/variants/save-error.vue'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const dialog = () => document.querySelector('[role="dialog"]') as HTMLElement | null

const openDrawer = async (label: RegExp) => {
  const trigger = Array.from(document.querySelectorAll('button')).find((button) =>
    label.test(button.textContent ?? '')
  ) as HTMLButtonElement
  await userEvent.click(trigger)
  await waitFor(() => expect(dialog()).not.toBeNull())
  return dialog() as HTMLElement
}

const visibleText = (node: HTMLElement) => {
  const copy = node.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove())
  return copy.textContent?.trim()
}

const buttonIn = (root: HTMLElement, text: string) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => visibleText(button) === text
  ) as HTMLButtonElement

const wait = { timeout: 4000 }

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})

const dialogs = () => Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]'))

const lastDialog = () => dialogs()[dialogs().length - 1] as HTMLElement
const instanceProps = { instances: sampleFunctionInstances, functions: sampleFunctions }

describe('create-drawer#Certificate', () => {
  it('reads the pasted certificate and flags the missing private key only after Save', async () => {
    render(Certificate)
    const panel = await openDrawer(/Create certificate/)
    const details = await waitFor(() => {
      const node = panel.querySelector('[data-testid="certificate-details"]')
      expect(node).not.toBeNull()
      return node as HTMLElement
    })
    expect(details.textContent).toContain('shop.example.com')
    expect(details.textContent).toContain('Example Test CA')
    expect(details.textContent).toContain('Nov 30, 2028')
    expect(panel.textContent).not.toContain('Paste the private key')
    await expectNoA11yViolations(panel)
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() =>
      expect(panel.textContent).toContain('Paste the private key that signed the certificate.')
    )
    await waitFor(() => expect(document.activeElement?.tagName).toBe('TEXTAREA'))
  })

  it('sets the certificate and the private key in the monospace face through the Textarea prop', async () => {
    render(Certificate)
    const panel = await openDrawer(/Create certificate/)
    const pems = Array.from(panel.querySelectorAll('textarea'))
    expect(pems).toHaveLength(2)
    for (const pem of pems) expect(pem.closest('[data-monospace]')).toBeTruthy()
  })

  it('asks before Escape discards an edited certificate; Escape on the alert keeps the drawer', async () => {
    render(Certificate)
    const panel = await openDrawer(/Create certificate/)
    const name = within(panel).getByRole('textbox', { name: /^Name\b/ }) as HTMLInputElement
    await fireEvent.update(name, 'store.example.com')
    await userEvent.keyboard('{Escape}')
    const confirm = await screen.findByRole('alertdialog')
    expect(within(confirm).getByRole('button', { name: 'Keep editing' })).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(document.querySelector('[role="alertdialog"]')).toBeNull(), wait)
    expect(panel.isConnected).toBe(true)
    expect(name.value).toBe('store.example.com')
    await userEvent.keyboard('{Escape}')
    const again = await screen.findByRole('alertdialog')
    await fireEvent.click(within(again).getByRole('button', { name: 'Discard changes' }))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), wait)
  })

  it('closes at once on Escape when the prefilled certificate is untouched', async () => {
    render(Certificate)
    await openDrawer(/Create certificate/)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), wait)
    expect(document.querySelector('[role="alertdialog"]')).toBeNull()
  })
})

describe('create-drawer#Certificate live data', () => {
  it('opens blank with no defaults', async () => {
    render(CertificateDrawer)
    const panel = await openDrawer(/Create certificate/)
    expect(within(panel).getByRole<HTMLInputElement>('textbox', { name: /^Name\b/ }).value).toBe('')
    expect(panel.querySelector('textarea')?.value).toBe('')
  })

  it('counts the expiry from now, and an expired certificate stops Save', async () => {
    const view = render(CertificateDrawer, {
      props: { now: '2026-12-22T00:00:00Z', defaultValues: sampleCertificateValues }
    })
    const panel = await openDrawer(/Create certificate/)
    expect(panel.textContent).toContain('Valid for 709 more days')
    await view.rerender({ now: '2029-01-01T00:00:00Z' })
    expect(within(panel).getByText('Expired')).toBeTruthy()
    await fireEvent.update(
      panel.querySelectorAll('textarea')[1] as HTMLTextAreaElement,
      '-----BEGIN PRIVATE KEY-----'
    )
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() =>
      expect(panel.querySelectorAll('textarea')[0]?.getAttribute('aria-invalid')).toBe('true')
    )
    expect(view.emitted('submit')).toBeUndefined()
  })
})

describe('create-drawer', () => {
  it('marks the fields required up front and shows Field.Error alerts after an empty submit', async () => {
    render(CreateInDrawer, { props: sampleDomainOptions })
    await fireEvent.click(screen.getByRole('button', { name: 'Add domain' }))
    const dialog = await screen.findByRole('dialog')
    const domain = within(dialog).getByRole('textbox', { name: /Domain/ })
    expect(domain.hasAttribute('required')).toBe(true)
    expect(domain.getAttribute('aria-invalid')).not.toBe('true')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Add' }))
    const alerts = await within(dialog).findAllByRole('alert')
    expect(alerts.length).toBe(2)
    expect(domain.getAttribute('aria-invalid')).toBe('true')
    await waitFor(() => {
      const focused = document.activeElement as HTMLElement
      expect(dialog.contains(focused)).toBe(true)
      expect(focused.getAttribute('aria-invalid')).toBe('true')
    }, wait)
  })

  it('emits the values on a valid save and closes when the page sets open', async () => {
    const view = render(CreateInDrawer, {
      props: { ...sampleDomainOptions, open: true, 'onUpdate:open': () => undefined }
    })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.update(within(dialog).getByRole('textbox', { name: /Domain/ }), 'acme-store')
    await fireEvent.click(within(dialog).getByRole('combobox', { name: /Environment/ }))
    await fireEvent.click(await screen.findByRole('option', { name: 'Production' }))
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Add' }))
    const submits = view.emitted('submit') as [Event, Record<string, string>][]
    expect(submits).toHaveLength(1)
    expect(submits[0][0]).toBeInstanceOf(Event)
    expect(submits[0][1]).toEqual({
      kind: 'free',
      domain: 'acme-store',
      environment: 'Production',
      certificate: '',
      host: 'acme-store.azion.app'
    })
    expect(dialog.isConnected).toBe(true)
    await view.rerender({ open: false })
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), wait)
  })

  it('closes at once on Escape while the form is clean', async () => {
    render(CreateInDrawer, { props: sampleDomainOptions })
    await fireEvent.click(screen.getByRole('button', { name: 'Add domain' }))
    await screen.findByRole('dialog')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), wait)
    expect(document.querySelector('[role="alertdialog"]')).toBeNull()
  })

  it('asks before Escape discards typed input, and keeps it on Keep editing', async () => {
    render(CreateInDrawer, { props: sampleDomainOptions })
    await fireEvent.click(screen.getByRole('button', { name: 'Add domain' }))
    const dialog = await screen.findByRole('dialog')
    const domain = within(dialog).getByRole('textbox', { name: /Domain/ }) as HTMLInputElement
    await fireEvent.update(domain, 'acme-store')
    await userEvent.keyboard('{Escape}')
    const confirm = await screen.findByRole('alertdialog')
    expect(confirm.textContent).toContain('Unsaved changes')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(document.querySelector('[role="alertdialog"]')).toBeNull(), wait)
    expect(dialog.isConnected).toBe(true)
    expect(domain.value).toBe('acme-store')
  })

  it('closes the drawer when the user discards the typed input', async () => {
    const view = render(CreateInDrawer, { props: sampleDomainOptions })
    await fireEvent.click(screen.getByRole('button', { name: 'Add domain' }))
    const dialog = await screen.findByRole('dialog')
    await fireEvent.update(within(dialog).getByRole('textbox', { name: /Domain/ }), 'acme-store')
    await fireEvent.click(within(dialog).getByRole('button', { name: /Close/ }))
    const confirm = await screen.findByRole('alertdialog')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Discard changes' }))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), wait)
    expect(view.emitted('update:open')?.at(-1)).toEqual([false])
  })

  it('ends the footer with Cancel then the primary action, and Cancel goes through the guard', async () => {
    const view = render(CreateInDrawer, { props: sampleDomainOptions })
    await fireEvent.click(screen.getByRole('button', { name: 'Add domain' }))
    const dialog = await screen.findByRole('dialog')
    const footer = dialog.querySelector('[data-testid="panel-footer"]') as HTMLElement
    const labels = Array.from(footer.querySelectorAll('button')).map((button) =>
      visibleText(button)
    )
    expect(labels).toEqual(['Cancel', 'Add'])
    await fireEvent.update(within(dialog).getByRole('textbox', { name: /Domain/ }), 'acme-store')
    await fireEvent.click(buttonIn(footer, 'Cancel'))
    const confirm = await screen.findByRole('alertdialog')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Discard changes' }))
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), wait)
    expect(view.emitted('update:open')?.at(-1)).toEqual([false])
  })

  it('renames its title, field and Cancel through labels', async () => {
    render(CreateInDrawer, {
      props: {
        ...sampleDomainOptions,
        labels: { title: 'Adicionar domínio', domain: 'Domínio', cancel: 'Cancelar' }
      }
    })
    await fireEvent.click(screen.getByRole('button', { name: 'Adicionar domínio' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('textbox', { name: /Domínio/ })).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toBeTruthy()
    expect(within(dialog).getAllByText('Environment').length).toBeGreaterThan(0)
  })

  it('lists the environments it is given instead of the sample', async () => {
    render(CreateInDrawer, {
      props: {
        ...sampleDomainOptions,
        defaultOpen: true,
        environments: [{ value: 'Canary', label: 'Canary', deploymentPolicy: 'versioned_urls' }]
      }
    })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.click(within(dialog).getByRole('combobox', { name: /Environment/ }))
    expect(await screen.findByRole('option', { name: 'Canary' })).toBeTruthy()
    expect(screen.queryByRole('option', { name: 'Production' })).toBeNull()
  })

  it('asks the page for Create environment and selects the environment it adds', async () => {
    const environments = [
      { value: 'Production', label: 'Production', deploymentPolicy: 'single_version' as const }
    ]
    const view = render(CreateInDrawer, {
      props: { ...sampleDomainOptions, defaultOpen: true, environments }
    })
    const dialog = await screen.findByRole('dialog')
    const select = within(dialog).getByRole('combobox', { name: /Environment/ })
    await fireEvent.click(select)
    await fireEvent.click(await screen.findByTestId('select-content__action'))
    expect(view.emitted('update:environmentOpen')?.[0]).toEqual([true])
    await view.rerender({
      environments: [
        ...environments,
        { value: 'Canary', label: 'Canary', deploymentPolicy: 'versioned_urls' as const }
      ]
    })
    await waitFor(() => expect(select.textContent).toContain('Canary'))
  })

  it('keeps the edited environment when the list loads after the drawer opened', async () => {
    const option = (value: string) => ({
      value,
      label: value,
      deploymentPolicy: 'versioned_urls' as const
    })
    const view = render(CreateInDrawer, {
      props: {
        ...sampleDomainOptions,
        defaultOpen: true,
        mode: 'edit',
        environments: [],
        defaultValues: { domain: 'acme-store', environment: 'Staging' }
      }
    })
    const dialog = await screen.findByRole('dialog')
    await view.rerender({ environments: [option('Production'), option('Staging')] })
    const select = within(dialog).getByRole('combobox', { name: /Environment/ })
    await waitFor(() => expect(select.textContent).toContain('Staging'))
    await view.rerender({
      environments: [option('Production'), option('Staging'), option('Canary')]
    })
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(view.emitted<unknown[]>('submit')?.[0]?.[1]).toMatchObject({ environment: 'Staging' })
  })

  it('puts the chosen certificate back after a visit to the free platform domain', async () => {
    render(EditDomain)
    await userEvent.click(screen.getByRole('button', { name: 'Actions for www.example.com' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }))
    const dialog = await screen.findByRole('dialog')
    const certificate = () => within(dialog).getByRole('combobox', { name: /Certificate/ })
    expect(certificate().textContent).toContain('example.com wildcard')
    await fireEvent.click(within(dialog).getByRole('radio', { name: /free/i }))
    await waitFor(() =>
      expect(within(dialog).queryByRole('combobox', { name: /Certificate/ })).toBeNull()
    )
    await fireEvent.click(within(dialog).getByRole('radio', { name: /my own/i }))
    await waitFor(() => expect(certificate().textContent).toContain('example.com wildcard'))
  })

  it('keeps the values after a failed save and retries from the alert', async () => {
    const view = render(CreateInDrawerSaveFailed)
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/wasn't added/)).toBeTruthy()
    expect(
      (within(dialog).getByRole('textbox', { name: /Domain/ }) as HTMLInputElement).value
    ).toBe('acme-store')
    await expectNoA11yViolations(view.baseElement as HTMLElement)
  })

  it('emits submit again from Try again in the error alert', async () => {
    const view = render(CreateInDrawer, {
      props: {
        ...sampleDomainOptions,
        defaultOpen: true,
        defaultValues: { domain: 'acme-store', environment: 'Production' },
        error: "acme-store.azion.app wasn't added."
      }
    })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Try again' }))
    const submits = view.emitted('submit') as [Event, { host: string }][]
    expect(submits).toHaveLength(1)
    expect(submits[0][1].host).toBe('acme-store.azion.app')
  })

  it('locks the form while loading and does not emit', async () => {
    const view = render(CreateInDrawer, {
      props: {
        ...sampleDomainOptions,
        defaultOpen: true,
        loading: true,
        defaultValues: { domain: 'acme-store', environment: 'Production' }
      }
    })
    const dialog = await screen.findByRole('dialog')
    expect(dialog.querySelector('fieldset')?.disabled).toBe(true)
    dialog.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }))
    expect(view.emitted('submit')).toBeUndefined()
  })
})

describe('create-drawer#CreateEnvironment', () => {
  it('reveals the allowlist and branch fields and checks them only on submit', async () => {
    render(CreateEnvironment)
    await fireEvent.click(screen.getByRole('button', { name: 'Create environment' }))
    const drawer = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    const panel = within(drawer)
    expect(panel.queryByRole('textbox', { name: 'IP addresses and CIDR ranges' })).toBeNull()
    await fireEvent.click(panel.getByRole('switch', { name: /IP allowlist/ }))
    const cidrs = panel.getByRole('textbox', { name: 'IP addresses and CIDR ranges' })
    await fireEvent.update(cidrs, '203.0.113.0/24\n198.51.100.300')
    await fireEvent.click(panel.getByRole('switch', { name: /Branch tracking/ }))
    expect(
      (panel.getByRole('textbox', { name: /^Branch match\b/ }) as HTMLInputElement).value
    ).toBe('main')
    await fireEvent.update(panel.getByRole('textbox', { name: /^Name\b/ }), 'Preview')
    expect(panel.queryByText(/Invalid IPv4 address/)).toBeNull()
    await fireEvent.click(panel.getByRole('button', { name: 'Add' }))
    expect(panel.getByText('An environment with this name already exists.')).toBeTruthy()
    expect(panel.getByText('Invalid IPv4 address or CIDR range: 198.51.100.300.')).toBeTruthy()
    await expectNoA11yViolations(drawer)
  })

  it('stacks above Add domain and selects the new environment back', async () => {
    render(CreateEnvironment)
    await fireEvent.click(screen.getByRole('button', { name: 'Add domain' }))
    const domain = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    await fireEvent.click(within(domain).getByRole('combobox', { name: /^Environment/ }))
    await fireEvent.click(await screen.findByTestId('select-content__action'))
    const stacked = await waitFor(() => {
      expect(dialogs()).toHaveLength(2)
      return lastDialog()
    })
    await fireEvent.update(within(stacked).getByRole('textbox', { name: /^Name\b/ }), 'Canary')
    await fireEvent.click(within(stacked).getByRole('button', { name: 'Add' }))
    await waitFor(() => expect(dialogs()).toHaveLength(1), wait)
    expect(within(domain).getByRole('combobox', { name: /^Environment/ }).textContent).toContain(
      'Canary'
    )
  })
})

describe('create-drawer#NestedDrawer', () => {
  const openConnector = async () => {
    render(NestedDrawer)
    await fireEvent.click(screen.getByRole('button', { name: 'Add page' }))
    const page = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    await fireEvent.click(within(page).getByRole('combobox', { name: /^Connector/ }))
    await fireEvent.click(await screen.findByTestId('select-content__action'))
    const nested = await waitFor(() => {
      expect(dialogs()).toHaveLength(2)
      return lastDialog()
    })
    return { page, nested }
  }

  it('validates the nested form, then selects the new connector back on save', async () => {
    const { page, nested } = await openConnector()
    await fireEvent.click(within(nested).getByRole('button', { name: 'Create' }))
    expect(within(nested).getAllByText('This field is required.')).toHaveLength(2)
    await fireEvent.update(within(nested).getByRole('textbox', { name: /^Name\b/ }), 'pages-cdn')
    await fireEvent.update(
      within(nested).getByRole('textbox', { name: /^Address/ }),
      'cdn.example.com'
    )
    await fireEvent.click(within(nested).getByRole('button', { name: 'Create' }))
    await waitFor(() => expect(dialogs()).toHaveLength(1), wait)
    expect(within(page).getByRole('combobox', { name: /^Connector/ }).textContent).toContain(
      'pages-cdn'
    )
  })

  it('asks before closing the nested drawer while dirty', async () => {
    const { nested } = await openConnector()
    await fireEvent.update(within(nested).getByRole('textbox', { name: /^Name\b/ }), 'draft')
    await fireEvent.click(within(nested).getByRole('button', { name: 'Cancel' }))
    const ask = await screen.findByRole('alertdialog')
    expect(dialogs()).toHaveLength(2)
    await fireEvent.click(within(ask).getByRole('button', { name: /discard/i }))
    await waitFor(() => expect(dialogs()).toHaveLength(1), wait)
  })
})

describe('create-drawer#FunctionInstance', () => {
  it('builds the argument fields from the chosen function and flags required ones after submit', async () => {
    render(FunctionInstance)
    await fireEvent.click(screen.getByRole('button', { name: 'Add function instance' }))
    const drawer = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    const panel = within(drawer)
    expect(panel.queryByRole('heading', { name: /Arguments/ })).toBeNull()
    await fireEvent.click(panel.getByRole('combobox', { name: /^Function\b/ }))
    await fireEvent.click(await screen.findByRole('option', { name: 'image-resizer' }))
    expect(panel.getByRole('heading', { name: /Arguments/ })).toBeTruthy()
    expect(panel.getByLabelText(/Width/)).toBeTruthy()
    await fireEvent.update(panel.getByRole('textbox', { name: /^Name\b/ }), 'thumbnails')
    expect(panel.queryByText('This field is required.')).toBeNull()
    await fireEvent.click(panel.getByRole('button', { name: 'Add' }))
    await waitFor(() => expect(panel.getByText('This field is required.')).toBeTruthy())
    await expectNoA11yViolations(drawer)
  })

  it('opens with the function helper as plain guidance, not an error', async () => {
    render(FunctionInstance)
    await fireEvent.click(screen.getByRole('button', { name: 'Add function instance' }))
    const drawer = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    const panel = within(drawer)
    expect(panel.getByText('Its arguments appear below once a function is chosen.')).toBeTruthy()
    expect(panel.queryAllByRole('alert')).toHaveLength(0)
    const trigger = panel.getByRole('combobox', { name: /^Function\b/ })
    expect(trigger.getAttribute('aria-invalid')).not.toBe('true')
    await fireEvent.click(panel.getByRole('button', { name: 'Add' }))
    await waitFor(() => expect(panel.getByText('Select a function.')).toBeTruthy())
    expect(trigger.getAttribute('aria-invalid')).toBe('true')
  })

  it('opens an instance to edit with its saved arguments', async () => {
    render(FunctionInstance)
    await fireEvent.click(screen.getByRole('button', { name: 'Edit resize-product-images' }))
    const drawer = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    const panel = within(drawer)
    expect(panel.getByRole('heading', { name: 'Edit function instance' })).toBeTruthy()
    expect((panel.getByLabelText(/Width/) as HTMLInputElement).value).toBe('800')
    expect(panel.getByRole('radiogroup', { name: 'Arguments view' })).toBeTruthy()
  })

  it('takes its functions, shows JSON only for a function with no schema, and keeps the drawer with the error', async () => {
    const view = render(FunctionInstanceDrawer, {
      props: {
        ...instanceProps,
        instances: [
          { id: 'i-1', name: 'edge-auth', functionId: 'fn-auth', args: { realm: 'api' } }
        ],
        functions: [{ value: 'fn-auth', label: 'auth-check', runtime: 'JavaScript' }]
      }
    })
    expect(screen.getByText('auth-check')).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Delete edge-auth' }))
    const [[deleteEvent, deleted]] = view.emitted('delete') as [[Event, { id: string }]]
    expect(deleteEvent).toBeInstanceOf(Event)
    expect(deleted.id).toBe('i-1')
    await fireEvent.click(screen.getByRole('button', { name: 'Edit edge-auth' }))
    const drawer = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    const panel = within(drawer)
    expect(panel.queryByRole('radiogroup', { name: 'Arguments view' })).toBeNull()
    expect(panel.getByText(/declares no argument fields/)).toBeTruthy()
    await fireEvent.click(panel.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(view.emitted('submit')).toHaveLength(1))
    const [[event, record]] = view.emitted('submit') as [[Event, { args: unknown }]]
    expect(event).toBeInstanceOf(Event)
    expect(record.args).toEqual({ realm: 'api' })
    await view.rerender({ error: "The instance wasn't saved." })
    expect(await panel.findByText("The instance wasn't saved.")).toBeTruthy()
    expect(dialogs()).toHaveLength(1)
  })

  it('blocks Save on invalid JSON until the JSON or a field replaces it', async () => {
    const view = render(FunctionInstanceDrawer, { props: instanceProps })
    await fireEvent.click(screen.getByRole('button', { name: 'Edit resize-product-images' }))
    const drawer = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    const panel = within(drawer)
    await fireEvent.click(panel.getByRole('radio', { name: 'JSON' }))
    const editor = await waitFor(() => {
      const node = drawer.querySelector<HTMLTextAreaElement>('textarea')
      expect(node).not.toBeNull()
      return node as HTMLTextAreaElement
    })
    await fireEvent.update(editor, '{ "width": ')
    await fireEvent.click(panel.getByRole('radio', { name: 'Fields' }))
    await panel.findByLabelText(/Width/)
    await fireEvent.click(panel.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(drawer.querySelector('textarea')).not.toBeNull())
    expect(view.emitted('submit')).toBeUndefined()
    await fireEvent.click(panel.getByRole('radio', { name: 'Fields' }))
    await fireEvent.update(await panel.findByLabelText(/Width/), '640')
    await fireEvent.click(panel.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(view.emitted('submit')).toHaveLength(1))
    const [[, record]] = view.emitted('submit') as [[Event, { args: { width: number } }]]
    expect(record.args.width).toBe(640)
  })

  it('confirms Delete with the consequence and removes the row with a toast', async () => {
    render(FunctionInstance)
    await fireEvent.click(screen.getByRole('button', { name: 'Delete resize-product-images' }))
    const confirm = await screen.findByRole('alertdialog')
    expect(within(confirm).getByText(/stops running on this resource/)).toBeTruthy()
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Delete function instance' }))
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Edit resize-product-images' })).toBeNull()
    )
    expect(
      await screen.findByText('resize-product-images deleted.', {
        ignore: '[aria-live], script, style'
      })
    ).toBeTruthy()
  })

  it('closes an untouched edit at once on Escape', async () => {
    render(FunctionInstance)
    await fireEvent.click(screen.getByRole('button', { name: 'Edit resize-product-images' }))
    await waitFor(() => expect(dialogs()).toHaveLength(1))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(dialogs()).toHaveLength(0), wait)
    expect(document.querySelector('[role="alertdialog"]')).toBeNull()
  })
})

describe('create-drawer#FunctionInstance load states', () => {
  it('holds the Edit form with skeletons and keeps Save off while the instance loads', async () => {
    render(InstanceLoading)
    const drawer = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    const panel = within(drawer)
    expect(panel.getByRole('status', { name: 'Loading resize-product-images' })).toBeTruthy()
    expect(panel.queryByRole('combobox', { name: /^Function\b/ })).toBeNull()
    const save = panel.getByRole('button', { name: /^Save/ })
    expect(save.getAttribute('aria-disabled')).toBe('true')
    expect(save.getAttribute('title')).toBe('The instance is still loading.')
    expect(save.getAttribute('aria-keyshortcuts')).toBeNull()
    expect(save.querySelector('kbd')).toBeNull()
    await expectNoA11yViolations(drawer)
  })

  it('replaces the form with a danger alert and Try again when the instance fails to load', async () => {
    render(InstanceError)
    const drawer = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    const panel = within(drawer)
    expect(panel.getByText('Could not load resize-product-images')).toBeTruthy()
    expect(panel.getByText(/The request timed out/)).toBeTruthy()
    await fireEvent.click(panel.getByRole('button', { name: 'Try again' }))
    expect(panel.getByRole('status', { name: 'Loading resize-product-images' })).toBeTruthy()
    await waitFor(
      () => expect((panel.getByLabelText(/Width/) as HTMLInputElement).value).toBe('800'),
      wait
    )
    await expectNoA11yViolations(drawer)
  })

  it('emits edit with the instance and fills the form once the load ends', async () => {
    const view = render(FunctionInstanceDrawer, { props: instanceProps })
    await fireEvent.click(screen.getByRole('button', { name: 'Edit eu-storefront' }))
    const [event, instance] = view.emitted<unknown[]>('edit')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(instance).toMatchObject({ id: 'instance-2', name: 'eu-storefront' })
    expect(view.emitted<string[]>('update:editKey')?.[0]).toEqual(['instance-2'])
    await view.rerender({ editKey: 'instance-2', open: true, instanceLoading: true })
    const panel = within(lastDialog())
    expect(panel.getByRole('status', { name: 'Loading eu-storefront' })).toBeTruthy()
    await fireEvent.submit(lastDialog().querySelector('form') as HTMLFormElement)
    expect(view.emitted('submit')).toBeUndefined()
    await view.rerender({ instanceLoading: false })
    await waitFor(() => expect(panel.getByRole('textbox', { name: /^Name\b/ })).toBeTruthy())
    expect((panel.getByRole('textbox', { name: /^Name\b/ }) as HTMLInputElement).value).toBe(
      'eu-storefront'
    )
  })
  it.each([
    [403, "You can't edit resize-product-images", 'permission'],
    [404, 'resize-product-images no longer exists', 'not-found']
  ])('picks the failed load state by status %i, without Try again', async (status, title, kind) => {
    render(FunctionInstanceDrawer, {
      props: {
        ...instanceProps,
        open: true,
        editKey: 'instance-1',
        instanceError: { status, detail: 'Request failed.' }
      }
    })
    const drawer = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    const panel = within(drawer)
    expect(panel.getByText(title)).toBeTruthy()
    const blocked = drawer.querySelector('[data-testid="function-instance-drawer__blocked"]')
    expect(blocked?.getAttribute('data-type')).toBe(kind)
    expect(panel.queryByRole('button', { name: 'Try again' })).toBeNull()
    const save = panel.getByRole('button', { name: /^Save/ })
    expect(save.getAttribute('aria-disabled')).toBe('true')
    expect(save.getAttribute('title')).toBe(title)
    await expectNoA11yViolations(drawer)
  })
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)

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

describe('create-drawer keyboard', () => {
  it('opens with the cursor in the first field and submits with Cmd or Ctrl Enter', async () => {
    const view = render(CreateInDrawer, {
      props: { ...sampleDomainOptions, open: true, 'onUpdate:open': () => undefined }
    })
    const dialog = await screen.findByRole('dialog')
    const environment = within(dialog).getByRole('combobox', { name: /Environment/ })
    await waitFor(() => expect(document.activeElement).toBe(environment), wait)
    const submit = within(dialog).getByRole('button', { name: 'Add' })
    expect(submit.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    const domain = within(dialog).getByRole('textbox', { name: /Domain/ })
    await fireEvent.update(domain, 'acme-store')
    await fireEvent.click(environment)
    await fireEvent.click(await screen.findByRole('option', { name: 'Production' }))
    pressSubmitShortcut(domain)
    await waitFor(() => expect(view.emitted('submit')).toHaveLength(1), wait)
    const [event, values] = view.emitted<unknown[]>('submit')?.[0] ?? []
    expect(event).toBeInstanceOf(Event)
    expect(values).toMatchObject({ domain: 'acme-store', environment: 'Production' })
  })

  it('ignores the shortcut while the save is in flight', async () => {
    const view = render(CreateInDrawer, {
      props: { ...sampleDomainOptions, open: true, loading: true, 'onUpdate:open': () => undefined }
    })
    const dialog = await screen.findByRole('dialog')
    pressSubmitShortcut(dialog)
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('submits only the top drawer when Create environment stacks above Add domain', async () => {
    render(CreateEnvironment)
    await fireEvent.click(screen.getByRole('button', { name: 'Add domain' }))
    const domain = await waitFor(() => {
      expect(dialogs()).toHaveLength(1)
      return lastDialog()
    })
    await fireEvent.click(within(domain).getByRole('combobox', { name: /^Environment/ }))
    await fireEvent.click(await screen.findByTestId('select-content__action'))
    const stacked = await waitFor(() => {
      expect(dialogs()).toHaveLength(2)
      return lastDialog()
    })
    const name = within(stacked).getByRole('textbox', { name: /^Name\b/ })
    await fireEvent.update(name, 'Canary')
    pressSubmitShortcut(name)
    await waitFor(() => expect(dialogs()).toHaveLength(1), wait)
    expect(within(domain).getByRole('combobox', { name: /^Environment/ }).textContent).toContain(
      'Canary'
    )
    expect(domain.textContent).not.toContain('This field is required.')
  })
})

describe('create-drawer variant parts are props in, events out (A7-R6-3)', () => {
  it('AddRecord emits the record and leaves closing and the toast to the app', async () => {
    const view = render(AddRecordDrawer, { props: { open: true } })
    const drawer = await waitFor(() => {
      expect(dialog()).not.toBeNull()
      return dialog() as HTMLElement
    })
    await userEvent.type(within(drawer).getByRole('textbox', { name: /^Name/ }), 'www')
    await userEvent.type(within(drawer).getByRole('textbox', { name: /^Value/ }), '192.0.2.10')
    await userEvent.click(buttonIn(drawer, 'Add'))
    await waitFor(() => expect(view.emitted('submit')).toHaveLength(1))
    const [event, values] = view.emitted<[Event, { name: string; type: string }]>('submit')[0]!
    expect(event).toBeInstanceOf(Event)
    expect(values).toMatchObject({ name: 'www', type: 'A' })
    await new Promise((resolve) => setTimeout(resolve, 1000))
    expect(dialog()).not.toBeNull()
    expect(document.body.textContent).not.toContain('record www added')
  })

  it('AddRecord edits the record it is given, with no trigger of its own', async () => {
    const record = {
      name: 'www',
      type: 'CNAME',
      ttl: 300,
      value: 'example.com',
      description: 'Main site.',
      policy: 'weighted',
      weight: 40
    }
    const view = render(AddRecordDrawer, { props: { record, trigger: false } })
    expect(view.queryByRole('button', { name: 'Add record' })).toBeNull()
    await view.rerender({ open: true })
    const drawer = await waitFor(() => {
      expect(dialog()).not.toBeNull()
      return dialog() as HTMLElement
    })
    expect(within(drawer).getByRole('heading', { name: 'Edit record' })).toBeTruthy()
    const value = within(drawer).getByRole('textbox', { name: /^Value/ })
    expect((value as HTMLTextAreaElement).value).toBe('example.com')
    await userEvent.clear(value)
    await userEvent.type(value, 'app.example.com')
    await userEvent.click(buttonIn(drawer, 'Save'))
    await waitFor(() => expect(view.emitted('submit')).toHaveLength(1))
    const [, values] = view.emitted<[Event, typeof record]>('submit')[0]!
    expect(values).toEqual({ ...record, value: 'app.example.com' })
  })
})

describe('create-drawer hostnames and sections', () => {
  it('keeps the record name and its zone suffix in LTR order in every direction', async () => {
    render(AddRecordDrawer, { props: { zone: 'example.com', open: true } })
    const drawer = await waitFor(() => {
      expect(dialog()).not.toBeNull()
      return dialog() as HTMLElement
    })
    const name = within(drawer).getByRole('textbox', { name: /^Name/ })
    expect(name.closest('[dir="ltr"]')?.textContent).toContain('.example.com')
  })

  it('keeps the domain and its platform suffix in LTR order', async () => {
    render(CreateInDrawer, { props: { ...sampleDomainOptions, open: true } })
    const drawer = await waitFor(() => {
      expect(dialog()).not.toBeNull()
      return dialog() as HTMLElement
    })
    const domain = within(drawer).getByRole('textbox', { name: /^Domain/ })
    expect(domain.closest('[dir="ltr"]')).not.toBeNull()
  })

  it('titles the Add origin sections with SettingsGroup headings, like Add domain', async () => {
    render(OriginsPage)
    await fireEvent.click(screen.getAllByRole('button', { name: 'Add origin' })[0]!)
    const drawer = await waitFor(() => {
      expect(dialog()).not.toBeNull()
      return dialog() as HTMLElement
    })
    for (const name of ['General', 'Connection', 'Options'])
      expect(within(drawer).getByRole('heading', { name })).toBeTruthy()
    expect(drawer.querySelectorAll('[data-slot="settings-group"]')).toHaveLength(3)
  })
})

describe('create-drawer with no data', () => {
  it('offers no sample environment or certificate, and keeps the free certificate', async () => {
    render(CreateInDrawer, { props: { defaultOpen: true } })
    const drawer = await screen.findByRole('dialog')
    await fireEvent.click(within(drawer).getByRole('radio', { name: /my own/i }))
    const certificate = await within(drawer).findByRole('combobox', { name: /Certificate/ })
    expect(certificate.textContent).toContain('Free platform certificate')
    await fireEvent.click(within(drawer).getByRole('combobox', { name: /Environment/ }))
    expect(await screen.findByTestId('select-content__action')).toBeTruthy()
    expect(screen.queryByRole('option', { name: 'Production' })).toBeNull()
  })

  it('says each list is empty in the instance, origin and page parts', () => {
    const instances = render(FunctionInstanceDrawer)
    expect(screen.getByText('No function instances yet')).toBeTruthy()
    instances.unmount()
    const origins = render(OriginsPage)
    expect(screen.getByText('No origins yet')).toBeTruthy()
    origins.unmount()
    render(CustomPagesPage)
    expect(screen.getByText('No custom pages yet')).toBeTruthy()
  })

  it('names no zone in Add record until it is given one', async () => {
    const view = render(AddRecordDrawer, { props: { open: true } })
    const drawer = await screen.findByRole('dialog')
    expect(within(drawer).getByText(/^A new record in this zone/)).toBeTruthy()
    await view.rerender({ zone: 'example.org' })
    expect(within(drawer).getByText(/^A new record in example\.org/)).toBeTruthy()
    expect(within(drawer).getByText('.example.org')).toBeTruthy()
  })
})
