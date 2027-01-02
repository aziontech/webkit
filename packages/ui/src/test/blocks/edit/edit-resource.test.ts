import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import DetailResource from '../../../../blocks/detail/detail-resource/detail-resource.vue'
import { sampleResource } from '../../../../blocks/detail/detail-resource/sample'
import EditResource from '../../../../blocks/edit/edit-resource/edit-resource.vue'
import CacheSettingsPage from '../../../../blocks/edit/edit-resource/parts/cache-settings-page.vue'
import DataStreamPage from '../../../../blocks/edit/edit-resource/parts/data-stream-page.vue'
import DeployableSettingsPage from '../../../../blocks/edit/edit-resource/parts/deployable-settings-page.vue'
import PolicySettingsPage from '../../../../blocks/edit/edit-resource/parts/policy-settings-page.vue'
import ProtocolsPage from '../../../../blocks/edit/edit-resource/parts/protocols-page.vue'
import ResourceSettingsPage from '../../../../blocks/edit/edit-resource/parts/resource-settings-page.vue'
import WafSettingsPage from '../../../../blocks/edit/edit-resource/parts/waf-settings-page.vue'
import {
  sampleAccessList,
  sampleCacheSetting,
  sampleDataStream,
  sampleDeployableDomains,
  sampleDeployableEnvironments,
  sampleDeployableRecord,
  sampleDeployableResource,
  samplePolicy,
  sampleProject,
  sampleProtocolSettings,
  sampleWafRuleSet
} from '../../../../blocks/edit/edit-resource/sample'
import CacheSettings from '../../../../blocks/edit/edit-resource/variants/cache-settings.vue'
import DataStream from '../../../../blocks/edit/edit-resource/variants/data-stream.vue'
import DeployableSettings from '../../../../blocks/edit/edit-resource/variants/deployable-settings.vue'
import DestinationError from '../../../../blocks/edit/edit-resource/variants/destination-error.vue'
import PolicySettings from '../../../../blocks/edit/edit-resource/variants/policy-settings.vue'
import Preview from '../../../../blocks/edit/edit-resource/variants/preview.vue'
import Protocols from '../../../../blocks/edit/edit-resource/variants/protocols.vue'
import ResourceSettings from '../../../../blocks/edit/edit-resource/variants/resource-settings.vue'
import StaleRecord from '../../../../blocks/edit/edit-resource/variants/stale-record.vue'
import WafSettings from '../../../../blocks/edit/edit-resource/variants/waf-settings.vue'
import ConsoleLayout from '../../../components/layout/console-layout/console-layout.vue'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const wait = { timeout: 4000 }
const nameField = (root: Document | Element = document) =>
  root.querySelector<HTMLInputElement>('input[aria-label="Name"][required]')

const restoreOnline = () =>
  Object.defineProperty(globalThis.navigator, 'onLine', { configurable: true, value: true })

afterEach(() => {
  restoreOnline()
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})
describe('edit-resource#ResourceSettings list', () => {
  it('types addresses in the code face and keeps the --LT syntax on one line', async () => {
    render(ResourceSettings)
    const list = await screen.findByRole('textbox', { name: 'List' })
    expect(list.getAttribute('data-monospace')).not.toBeNull()
    const syntax = Array.from(document.querySelectorAll('code')).find(
      (code) => code.textContent === '--LT'
    )
    expect(syntax?.classList.contains('whitespace-nowrap')).toBe(true)
  })
})

describe('edit-resource locked modules', () => {
  it.each([
    ['Preview', Preview],
    ['StaleRecord', StaleRecord]
  ])('%s tags the locked module title with Upgrade to Pro', (_name, block) => {
    const view = render(block)
    const tags = Array.from(
      view.container.querySelectorAll<HTMLElement>(
        '[data-testid="settings-row__title"] [data-slot="tag"]:not([data-testid$="__required"])'
      )
    )
    expect(tags.length).toBeGreaterThan(0)
    for (const tag of tags) expect(tag.textContent?.trim()).toBe('Upgrade to Pro')
    expect(view.container.textContent).not.toContain('Contact sales')
  })
})

describe('edit-resource#StaleRecord', () => {
  const button = (label: string) =>
    Array.from(document.querySelectorAll('button')).find((el) => {
      const copy = el.cloneNode(true) as HTMLElement
      copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
      return copy.textContent?.trim() === label
    }) as HTMLButtonElement | undefined

  it('asks before Save overwrites the version saved elsewhere, then saves', async () => {
    const view = render(StaleRecord)
    expect(view.getByTestId('stale-record-notice').textContent).toContain('Changed elsewhere.')
    const save = await waitFor(() => {
      expect(button('Save')).toBeDefined()
      return button('Save')!
    })
    await fireEvent.click(save)
    const dialog = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
      expect(el).not.toBeNull()
      return el!
    })
    expect(dialog.textContent).toContain('Overwrite changes made elsewhere?')
    await fireEvent.click(
      Array.from(dialog.querySelectorAll('button')).find(
        (el) => el.textContent?.trim() === 'Overwrite and save'
      )!
    )
    await waitFor(() => expect(view.queryByTestId('stale-record-notice')).toBeNull(), wait)
    await waitFor(() => expect(button('Save')).toBeUndefined(), wait)
  })

  it('reloads the saved values and brings the edits back on Undo', async () => {
    const view = render(StaleRecord)
    const detection = () =>
      view.getByRole('switch', { name: 'Device detection' }).getAttribute('aria-checked')
    expect(detection()).toBe('true')
    await fireEvent.click(button('Reload')!)
    await waitFor(() => expect(view.getByTestId('stale-record-reloaded')).toBeTruthy())
    expect(detection()).toBe('false')
    expect(
      view.getByRole('switch', { name: 'Image optimization' }).getAttribute('aria-checked')
    ).toBe('true')
    await fireEvent.click(button('Undo')!)
    await waitFor(() => expect(detection()).toBe('true'))
    expect(view.getByTestId('stale-record-notice')).toBeTruthy()
  })

  it('leaves the default page without the notice', () => {
    const view = render(EditResource, { props: { resource: sampleProject } })
    expect(view.queryByTestId('stale-record-notice')).toBeNull()
  })
})

describe('edit-resource saving', () => {
  it('holds every field read-only, not disabled, while the save is in flight', async () => {
    const view = render(PolicySettingsPage, {
      props: { record: samplePolicy, defaultDraft: { debugRules: true }, loading: true }
    })
    const name = (await screen.findByRole('textbox', { name: 'Name' })) as HTMLInputElement
    expect(name.readOnly).toBe(true)
    expect(name.disabled).toBe(false)
    expect(view.container.querySelector('fieldset:disabled')).toBeNull()
    const toggles = screen.getAllByRole('switch').filter((toggle) => !toggle.matches(':disabled'))
    expect(toggles.length).toBeGreaterThan(0)
    for (const toggle of toggles) {
      expect(toggle.getAttribute('aria-readonly')).toBe('true')
      const checked = toggle.getAttribute('aria-checked')
      await fireEvent.click(toggle)
      expect(toggle.getAttribute('aria-checked')).toBe(checked)
    }
    expect(screen.getByRole('button', { name: 'Discard' })).toBeDisabled()
    expect(screen.getByTestId('settings-save-bar__saving').textContent).toBe('Saving changes…')
    expect(document.body.textContent).not.toContain('You have unsaved changes.')
  })
})

describe('edit-resource#WafSettings', () => {
  it('disables a threat sensitivity while the threat is off, without axe findings', async () => {
    const view = render(WafSettings)
    const sensitivity = screen.getByRole('combobox', { name: 'File upload sensitivity' })
    expect(sensitivity.hasAttribute('disabled')).toBe(true)
    await fireEvent.click(screen.getByRole('switch', { name: 'File upload' }))
    expect(
      screen.getByRole('combobox', { name: 'File upload sensitivity' }).hasAttribute('disabled')
    ).toBe(false)
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('raises the save bar on a change and confirms the save in a toast', async () => {
    render(WafSettings)
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull()
    await fireEvent.click(screen.getByRole('switch', { name: 'SQL injection' }))
    await fireEvent.click(await screen.findByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.getByText('Rule set saved.')).toBeTruthy(), wait)
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Discard' })).toBeNull())
  })
})

describe('edit-resource#CacheSettings', () => {
  it('rejects an edge TTL under 60 seconds and focuses the field', async () => {
    render(CacheSettings)
    const ttl = screen.getByRole('spinbutton', { name: 'Edge maximum TTL in seconds' })
    await fireEvent.update(ttl, '30')
    await fireEvent.blur(ttl)
    await fireEvent.click(await screen.findByRole('button', { name: 'Save' }))
    expect(
      await screen.findByText('The edge keeps an object for at least 60 seconds.')
    ).toBeTruthy()
    await waitFor(() => expect(document.activeElement).toBe(ttl))
    expect(ttl.getAttribute('aria-describedby')).toBe(
      'cache-edgeMaxAge-duration cache-edgeMaxAge-message'
    )
  })

  it('reads each TTL as a duration beside the seconds', async () => {
    const view = render(CacheSettings)
    expect(view.getByTestId('cache-settings__browser-duration').textContent?.trim()).toBe('7 days')
    expect(view.getByTestId('cache-settings__edge-duration').textContent?.trim()).toBe('30 days')
    expect(view.getByText('Up to 1 year (31,536,000 seconds).')).toBeTruthy()
    const ttl = screen.getByRole('spinbutton', { name: 'Edge maximum TTL in seconds' })
    await fireEvent.update(ttl, '31536000')
    await fireEvent.blur(ttl)
    await waitFor(() =>
      expect(view.getByTestId('cache-settings__edge-duration').textContent?.trim()).toBe('1 year')
    )
  })

  it('saves through the deploy toast with Edit and Redeploy', async () => {
    render(CacheSettings)
    await fireEvent.click(screen.getByRole('switch', { name: 'Large file optimization' }))
    await fireEvent.click(await screen.findByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.getByText('static-assets is live.')).toBeTruthy(), wait)
    expect(screen.getByRole('button', { name: 'Redeploy' })).toBeTruthy()
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Discard' })).toBeNull())
  })
})

describe('edit-resource#Protocols', () => {
  it('keeps mutual authentication off until HTTPS is on', async () => {
    render(Protocols)
    const mtls = screen.getByRole('switch', { name: 'Mutual authentication' })
    expect(mtls.hasAttribute('disabled') || mtls.getAttribute('aria-disabled') === 'true').toBe(
      false
    )
    await fireEvent.click(screen.getByRole('switch', { name: 'HTTPS support' }))
    expect(screen.getByText('Turn on HTTPS support to use mutual authentication.')).toBeTruthy()
    expect(screen.queryByRole('combobox', { name: 'Minimum TLS version' })).toBeNull()
  })

  it('asks for a trusted CA before it saves', async () => {
    render(Protocols, { global: { stubs: { 'transition-group': false } } })
    await fireEvent.click(screen.getByRole('switch', { name: 'Mutual authentication' }))
    expect(await screen.findByText('Enforce')).toBeTruthy()
    await fireEvent.click(await screen.findByRole('button', { name: 'Save' }))
    expect(
      await screen.findByText('Mutual authentication needs a trusted CA certificate.')
    ).toBeTruthy()
    await expectNoA11yViolations(document.body)
  })
})

describe('edit-resource data contract', () => {
  const given = {
    name: 'acme-store',
    active: false,
    modules: {
      compression: false,
      caching: true,
      device_detection: false,
      custom_code: false,
      image_optimization: true,
      load_balancing: false,
      web_socket_proxy: false
    }
  }

  it('shows an empty state, never the sample, with no resource', () => {
    const view = render(EditResource)
    expect(view.getByText('No project to edit')).toBeTruthy()
    expect(nameField(view.container)).toBeNull()
    expect(view.container.textContent).not.toContain(sampleProject.name)
  })

  it('opens on the resource it is given instead of the sample', () => {
    render(EditResource, { props: { resource: given } })
    expect((nameField() as HTMLInputElement).value).toBe('acme-store')
  })

  it('emits submit with the edited values and discard', async () => {
    const { emitted } = render(EditResource, { props: { resource: given, loading: false } })
    const name = nameField() as HTMLInputElement
    await fireEvent.update(name, 'acme-shop')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy())
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    const [[event, values]] = emitted().submit as [[Event, typeof given]]
    expect(event).toBeInstanceOf(Event)
    expect(values).toEqual({ ...given, name: 'acme-shop' })
  })

  it('asks before the page is left with edits and stays when Keep editing is picked', async () => {
    let page: { confirmLeave: () => Promise<boolean> } | null = null
    render({
      components: { EditResource },
      setup: () => ({
        given,
        bind: (el: unknown) => {
          page = el as typeof page
        }
      }),
      template: '<EditResource :ref="bind" :resource="given" />'
    })
    await expect(page!.confirmLeave()).resolves.toBe(true)
    await fireEvent.update(nameField() as HTMLInputElement, 'acme-shop')
    const leaving = page!.confirmLeave()
    const dialog = await screen.findByRole('alertdialog', {}, wait)
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Keep editing' }))
    await expect(leaving).resolves.toBe(false)
  })

  it('rewords its headings, rows and save bar through labels', async () => {
    const labels = {
      settingsTitle: 'Configurações',
      generalLabel: 'Geral',
      projectChanged: 'Configurações do projeto alteradas.'
    }
    const view = render(EditResource, { props: { resource: given, labels } })
    expect(view.container.textContent).toContain('Configurações')
    expect(view.container.textContent).toContain('Geral')
    expect(view.container.textContent).toContain('Subscription modules')
    await fireEvent.update(nameField() as HTMLInputElement, 'acme-shop')
    await waitFor(() =>
      expect(document.body.textContent).toContain('Configurações do projeto alteradas.')
    )
  })

  it('raises the error toast with Try again when the save ends with an error', async () => {
    const { rerender } = render(EditResource, { props: { resource: given, loading: true } })
    await rerender({ resource: given, loading: false, error: 'Check your connection.' })
    await waitFor(
      () => expect(document.body.textContent).toContain("The project settings weren't saved."),
      wait
    )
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

describe('edit-resource save shortcut', () => {
  it('saves on Command S only while the form has changes, and labels Save with the keys', async () => {
    const { emitted } = render(EditResource, { props: { resource: sampleProject } })
    const clean = pressShortcut('s')
    expect(clean.defaultPrevented).toBe(false)
    expect(emitted().submit).toBeUndefined()
    const name = nameField() as HTMLInputElement
    await fireEvent.update(name, 'acme-shop')
    const save = await waitFor(() => screen.getByRole('button', { name: 'Save' }))
    expect(save.getAttribute('aria-keyshortcuts')).toBe('Meta+S Control+S')
    expect(save.querySelector('[data-testid="kbd"]')?.getAttribute('aria-hidden')).toBe('true')
    name.focus()
    const event = pressShortcut('s', name)
    expect(event.defaultPrevented).toBe(true)
    const submits = emitted().submit as [Event, { name: string }][]
    expect(submits).toHaveLength(1)
    expect(submits[0]![0]).toBe(event)
    expect(submits[0]![1].name).toBe('acme-shop')
  })
})

describe('edit/edit-resource DataStream', () => {
  it('edits Custom headers as rows and keeps a credential value masked', async () => {
    render(DataStream)
    const editor = await waitFor(() => {
      const field = document.querySelector<HTMLElement>('#data-stream-headers')
      expect(field).not.toBeNull()
      return field!
    })
    const values = Array.from(
      editor.querySelectorAll<HTMLInputElement>('input:not([type="hidden"])')
    ).map((input) => [input.type, input.value])
    expect(values).toEqual([
      ['text', 'X-Stream-Source'],
      ['text', 'acme-edge'],
      ['text', 'Authorization'],
      ['password', 'Bearer example-token']
    ])
    expect(within(editor).getAllByRole('button', { name: /Show/ })).toHaveLength(1)
    const sizes = Array.from(editor.querySelectorAll('input:not([type="hidden"])')).map((input) =>
      input.closest('[data-size]')?.getAttribute('data-size')
    )
    expect(new Set(sizes)).toEqual(new Set(['medium']))
    await expectNoA11yViolations(editor)
  })

  it('says a locked module is always on, so it never reads as switched off', () => {
    const view = render(PolicySettings)
    const ddos = view.getByRole('switch', { name: 'DDoS Protection' })
    expect(ddos.getAttribute('aria-checked')).toBe('true')
    expect(ddos.getAttribute('aria-readonly')).toBe('true')
    expect(ddos.matches(':disabled')).toBe(false)
    expect(view.getByText(/Always on for every policy\./)).toBeTruthy()
  })

  it('hands a valid stream to the app and waits for its answer before it commits', async () => {
    const view = render(DataStreamPage, { props: { stream: sampleDataStream } })
    const name = await waitFor(() => {
      const field = document.querySelector<HTMLInputElement>('input#data-stream-name')
      expect(field).not.toBeNull()
      return field!
    }, wait)
    await fireEvent.update(name, 'acme-stream')
    await fireEvent.click(await screen.findByRole('button', { name: 'Save' }, wait))

    const submits = view.emitted('submit') as [Event, { name: string }][]
    expect(submits).toHaveLength(1)
    expect(submits[0]![1].name).toBe('acme-stream')
  })

  it('opens on the stream it is given and settles on the one the app saved', async () => {
    const stream = { ...sampleDataStream, name: 'audit-stream' }
    const view = render(DataStreamPage, { props: { stream } })
    const name = document.querySelector<HTMLInputElement>('input#data-stream-name')!
    expect(name.value).toBe('audit-stream')
    await fireEvent.update(name, 'audit-stream-v2')
    await screen.findByRole('button', { name: 'Save' }, wait)
    await view.rerender({ stream: { ...stream, name: 'audit-stream-v2' } })
    expect(name.value).toBe('audit-stream-v2')
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Save' })).toBeNull(), wait)
  })

  it('reports a refused test record on the destination and keeps the edits', async () => {
    const view = render(DataStreamPage, {
      props: { stream: sampleDataStream, loading: false, error: '' }
    })
    const name = await waitFor(() => {
      const field = document.querySelector<HTMLInputElement>('input#data-stream-name')
      expect(field).not.toBeNull()
      return field!
    }, wait)
    await fireEvent.update(name, 'acme-stream')
    await view.rerender({ loading: true, error: '' })
    await fireEvent.click(await screen.findByRole('button', { name: 'Save' }, wait))
    await view.rerender({ loading: false, error: 'The endpoint did not answer within 10 seconds.' })

    await waitFor(() =>
      expect(document.body.textContent).toContain('The endpoint did not answer the test record')
    )
    await waitFor(() => expect(document.activeElement?.getAttribute('aria-invalid')).toBe('true'))
    expect(document.body.textContent).toContain('The endpoint did not answer within 10 seconds.')
    expect((name as HTMLInputElement).value).toBe('acme-stream')
  })

  it('opens on a refused test record without moving the focus', async () => {
    render(DestinationError)
    await waitFor(() =>
      expect(document.body.textContent).toContain('The endpoint did not answer within 10 seconds.')
    )
    expect(document.activeElement).toBe(document.body)
  })

  it('names the header cell that is missing before it saves', async () => {
    render(DataStream)
    const editor = await waitFor(() => document.querySelector<HTMLElement>('#data-stream-headers')!)
    await fireEvent.click(within(editor).getByRole('button', { name: 'Add header' }))
    await fireEvent.click(await screen.findByRole('button', { name: 'Save' }, wait))
    await waitFor(() => expect(editor.textContent).toContain('Enter a value.'))
    expect(editor.textContent).toContain('Enter a header name of letters, numbers and hyphens.')
    await waitFor(() => expect(document.activeElement?.getAttribute('aria-invalid')).toBe('true'))
    expect(editor.contains(document.activeElement)).toBe(true)
  })
})

describe('edit/edit-resource leave guard', () => {
  const reloadBlocked = () => {
    const event = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(event)
    return event.defaultPrevented
  }

  it.each([
    ['DeployableSettings', DeployableSettings],
    ['PolicySettings', PolicySettings],
    ['WafSettings', WafSettings],
    ['ResourceSettings', ResourceSettings],
    ['DataStream', DataStream],
    ['CacheSettings', CacheSettings],
    ['Protocols', Protocols]
  ])('%s warns on reload once the form holds edits', async (_name, variant) => {
    const view = render(variant)
    const control = await waitFor(() => {
      const found = view.container.querySelector<HTMLElement>(
        'input:not([type]):not([disabled]), input[type="text"]:not([disabled]), [role="switch"]:not([disabled])'
      )
      expect(found).not.toBeNull()
      return found!
    })
    expect(reloadBlocked()).toBe(false)
    if (control instanceof HTMLInputElement) await fireEvent.update(control, `${control.value}x`)
    else await fireEvent.click(control)
    await waitFor(() => expect(reloadBlocked()).toBe(true))
    view.unmount()
  })

  it('asks before a tab change drops the edits', async () => {
    const view = render(PolicySettings)
    const field = await waitFor(() => nameField(view.container)!)
    await fireEvent.update(field, `${field.value}x`)
    const other = Array.from(view.container.querySelectorAll<HTMLElement>('[role="tab"]')).find(
      (tab) => tab.getAttribute('aria-selected') !== 'true'
    )!
    await fireEvent.click(other)
    await waitFor(() =>
      expect(document.querySelector('[data-testid="unsaved-changes-dialog"]')).not.toBeNull()
    )
  })
})

describe('edit-resource subscription modules (A7-R6-10)', () => {
  it('keeps a sales-locked module switch focusable and says why on focus', async () => {
    render(EditResource, { props: { resource: sampleProject } })
    const proxy = await screen.findByRole('switch', { name: 'WebSocket Proxy' })
    expect(proxy.matches(':disabled')).toBe(false)
    expect(proxy.getAttribute('aria-readonly')).toBe('true')
    const checked = proxy.getAttribute('aria-checked')
    await fireEvent.click(proxy)
    expect(proxy.getAttribute('aria-checked')).toBe(checked)
    proxy.focus()
    await fireEvent.focusIn(proxy)
    await waitFor(() =>
      expect(screen.getByRole('tooltip').textContent).toContain(
        'Upgrade to Pro to activate this module.'
      )
    )
  })
})

describe('edit-resource name field ids', () => {
  it('gives each Name field its own id and points the required error at it', async () => {
    render(
      defineComponent({
        render: () => [
          h(EditResource, { resource: sampleProject }),
          h(EditResource, { resource: sampleProject })
        ]
      })
    )
    const fields = Array.from(
      document.querySelectorAll<HTMLInputElement>('input[aria-label="Name"][required]')
    )
    expect(fields).toHaveLength(2)
    expect(fields[0].id).not.toBe(fields[1].id)
    await fireEvent.update(fields[1], '')
    const saves = await screen.findAllByRole('button', { name: 'Save' })
    await fireEvent.click(saves.at(-1)!)
    await waitFor(() => expect(document.activeElement).toBe(fields[1]))
    const message = document.getElementById(fields[1].getAttribute('aria-describedby') ?? '')
    expect(message?.textContent).toBeTruthy()
  })
})

describe('edit-resource settings pages data contract', () => {
  it('opens the WAF page on the record it is given and emits the save', async () => {
    const view = render(WafSettingsPage, {
      props: {
        record: {
          name: 'Edge rules',
          active: true,
          mode: 'learning',
          threats: [{ id: 'sql-injection', enabled: false, sensitivity: 'medium' }]
        }
      }
    })
    expect(screen.getByRole('heading', { level: 1, name: 'Edge rules' })).toBeTruthy()
    await fireEvent.click(screen.getByRole('switch', { name: 'SQL injection' }))
    await fireEvent.click(await screen.findByRole('button', { name: 'Save' }))
    const [[event, values]] = view.emitted('submit') as [
      [Event, { threats: { enabled: boolean }[] }]
    ]
    expect(event).toBeInstanceOf(Event)
    expect(values.threats[0]?.enabled).toBe(true)
  })

  it('keeps the save bar while the app saves, and keeps the edits when the save fails', async () => {
    const view = render(ResourceSettingsPage, {
      props: {
        record: sampleAccessList,
        onSubmit: () => void view.rerender({ loading: true })
      }
    })
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), 'branch-ranges')
    await fireEvent.click(await screen.findByRole('button', { name: 'Save' }))
    expect(view.emitted('submit')).toHaveLength(1)
    expect(await screen.findByTestId('settings-save-bar__saving')).toBeTruthy()
    await view.rerender({ loading: false, error: 'The list is locked.' })
    expect(await screen.findByRole('button', { name: 'Save' })).toBeTruthy()
    expect((screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement).value).toBe(
      'branch-ranges'
    )
  })

  it('lands the policy save when the app ends it without an error', async () => {
    const view = render(PolicySettingsPage, {
      props: {
        record: samplePolicy,
        defaultDraft: { debugRules: true },
        onSubmit: () => void view.rerender({ loading: true })
      }
    })
    await fireEvent.click(await screen.findByRole('button', { name: 'Save' }))
    expect(view.emitted('submit')).toHaveLength(1)
    expect(await screen.findByTestId('settings-save-bar__saving')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Discard' })).not.toBeNull()
    await view.rerender({ loading: false })
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Discard' })).toBeNull())
  })

  it('emits delete from the deployable page and closes the dialog when the app is done', async () => {
    const view = render(DeployableSettingsPage, {
      props: { record: { ...sampleDeployableResource, name: 'acme-api', domains: [] } }
    })
    await fireEvent.click(screen.getByRole('button', { name: 'Delete resource' }))
    const dialog = await screen.findByRole('alertdialog')
    await fireEvent.update(within(dialog).getByRole('textbox'), 'acme-api')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Delete acme-api' }))
    expect(view.emitted('delete')).toHaveLength(1)
    await view.rerender({ deleting: true })
    await new Promise((resolve) => setTimeout(resolve, 1000))
    expect(screen.queryByRole('alertdialog')).not.toBeNull()
    await view.rerender({ deleting: false })
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull(), wait)
  })

  it('adds a domain in a drawer, checks it, and sends the domains with the save', async () => {
    const view = render(DeployableSettingsPage, {
      props: { record: sampleDeployableRecord, pageTabs: false }
    })
    expect(view.queryByRole('tablist')).toBeNull()
    expect(view.queryByRole('heading', { level: 1 })).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Add domain' }))
    const drawer = await screen.findByRole('dialog', { name: 'Add domain' })
    expect(within(drawer).getByTestId('deployable-add-domain-drawer')).toBeTruthy()
    const submit = within(drawer).getByRole('button', { name: /^Add domain/ })
    await fireEvent.click(submit)
    await waitFor(() => expect(drawer.textContent).toContain('Enter a domain.'))
    const field = within(drawer).getByRole('textbox')
    await fireEvent.update(field, 'not a domain')
    await fireEvent.click(submit)
    await waitFor(() => expect(drawer.textContent).toContain('Enter a domain such as'))
    await fireEvent.update(field, 'www.example.com')
    await fireEvent.click(submit)
    await waitFor(() =>
      expect(drawer.textContent).toContain('This resource already answers on this domain.')
    )
    await fireEvent.update(field, 'Store.Example.org')
    await fireEvent.click(submit)
    await waitFor(() => expect(view.container.textContent).toContain('store.example.org'))
    await fireEvent.click(await screen.findByRole('button', { name: /^Save/ }))
    const [[, values]] = view.emitted('submit') as [[Event, { domains: { domain: string }[] }]]
    expect(values.domains.map((row) => row.domain)).toContain('store.example.org')
  })

  it('removes a domain from the form and saves without it', async () => {
    const view = render(DeployableSettingsPage, {
      props: { record: { ...sampleDeployableResource, domains: sampleDeployableDomains } }
    })
    const certificates = Array.from(
      view.container.querySelectorAll<HTMLElement>('[data-slot="outcome-icon"]')
    )
    expect(certificates.length).toBe(sampleDeployableDomains.length)
    expect(view.container.textContent).toContain('No certificate')
    await fireEvent.click(view.getByRole('button', { name: 'Actions for www.example.com' }))
    await fireEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }))
    const dialog = await screen.findByRole('alertdialog')
    expect(dialog.textContent).toContain('www.example.com is removed from the form.')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Delete domain' }))
    await waitFor(() => expect(view.container.textContent).not.toContain('www.example.com'))
    await fireEvent.click(await screen.findByRole('button', { name: /^Save/ }))
    const [[, values]] = view.emitted('submit') as [[Event, { domains: { domain: string }[] }]]
    expect(values.domains.map((row) => row.domain)).not.toContain('www.example.com')
  })
})

describe('edit-resource#DeployableSettings inside the app tabs', () => {
  it('changes a domain from its row menu and sends it with the save', async () => {
    const view = render(DeployableSettingsPage, {
      props: { record: { ...sampleDeployableResource, domains: sampleDeployableDomains } }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Actions for www.example.com' }))
    await fireEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }))
    const drawer = await screen.findByRole('dialog', { name: 'Edit domain' })
    const field = within(drawer).getByRole('textbox') as HTMLInputElement
    expect(field.value).toBe('www.example.com')
    await fireEvent.update(field, 'shop.example.com')
    await fireEvent.click(within(drawer).getByRole('button', { name: /^Save/ }))
    await waitFor(() => expect(drawer.textContent).toContain('already answers on this domain'))
    await fireEvent.update(field, 'store.example.com')
    await fireEvent.click(within(drawer).getByRole('button', { name: /^Save/ }))
    await waitFor(() => expect(view.container.textContent).toContain('store.example.com'))
    expect(view.container.textContent).not.toContain('www.example.com')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), wait)
    await fireEvent.click(await screen.findByRole('button', { name: /^Save/ }))
    const [[, values]] = view.emitted('submit') as [[Event, { domains: { domain: string }[] }]]
    expect(values.domains.map((row) => row.domain)).toContain('store.example.com')
  })

  it('leaves the breadcrumb to the page with showBreadcrumb off', async () => {
    const page = (showBreadcrumb: boolean) =>
      defineComponent({
        render: () =>
          h(ConsoleLayout, null, {
            default: () =>
              h(DeployableSettingsPage, {
                record: sampleDeployableRecord,
                environments: sampleDeployableEnvironments,
                pageTabs: false,
                showBreadcrumb
              })
          })
      })
    render(page(true))
    expect(await screen.findByRole('combobox', { name: 'Switch environment' })).toBeTruthy()
    cleanup()
    render(page(false))
    await screen.findByRole('heading', { level: 2, name: 'Settings' })
    expect(screen.queryByRole('combobox', { name: 'Switch environment' })).toBeNull()
  })
})

describe('edit-resource tab set (A6-W7-4)', () => {
  const tabNames = (container: HTMLElement) =>
    Array.from(
      container.querySelector('[role="tablist"]')!.querySelectorAll<HTMLElement>('[role="tab"]')
    ).map((tab) => tab.textContent?.trim())

  it('draws the five tabs of the resource overview, on Settings, and hands any other tab back', async () => {
    const view = render(EditResource, { props: { resource: sampleProject } })
    const detail = render(DetailResource, { props: { resource: sampleResource } })
    const viewEl = view.container as HTMLElement
    const detailEl = detail.container as HTMLElement
    const shared = ['Overview', 'Versions', 'Build', 'Deployments', 'Settings']
    expect(tabNames(viewEl)).toEqual(shared)
    expect(tabNames(detailEl)).toEqual(shared)
    expect(
      within(viewEl).getByRole('tab', { name: 'Settings' }).getAttribute('aria-selected')
    ).toBe('true')
    await fireEvent.click(within(viewEl).getByRole('tab', { name: 'Versions' }))
    expect(view.emitted('update:tab')).toEqual([['versions']])
    await fireEvent.click(within(detailEl).getByRole('tab', { name: 'Settings' }))
    expect(detail.emitted('update:tab')).toEqual([['settings']])
  })
  it('leaves its own tabs and h1 out when the app draws the tabs', () => {
    const view = render(EditResource, { props: { resource: sampleProject, pageTabs: false } })
    expect(view.queryByRole('tablist')).toBeNull()
    expect(view.queryByRole('heading', { level: 1 })).toBeNull()
    expect(view.getByRole('heading', { level: 2, name: 'Settings' })).toBeTruthy()
  })
})

describe('edit-resource settings pages failures and late records', () => {
  const pages = [
    ['Policy', PolicySettingsPage, samplePolicy],
    ['WAF', WafSettingsPage, sampleWafRuleSet],
    ['Access list', ResourceSettingsPage, sampleAccessList],
    ['Deployable', DeployableSettingsPage, { ...sampleDeployableResource, domains: [] }]
  ] as const

  const nameOf = (root: Element) =>
    root.querySelector<HTMLInputElement>('input[aria-label="Name"]') as HTMLInputElement

  it.each(pages)('says why the %s save failed and saves again on Try again', async (...page) => {
    const [, component, sample] = page
    const view = render(component as typeof PolicySettingsPage, {
      props: { record: sample as never }
    })
    await fireEvent.update(nameOf(view.container), 'renamed')
    await fireEvent.click(await screen.findByRole('button', { name: /^Save/ }))
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: 'The resource is locked.' })
    await screen.findByText('The resource is locked.')
    expect(document.body.textContent).toContain("The settings weren't saved.")
    expect(nameOf(view.container).value).toBe('renamed')
    await fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('submit')).toHaveLength(2)
    await view.rerender({ loading: true, error: '' })
    await waitFor(() => expect(screen.queryByText('The resource is locked.')).toBeNull(), wait)
    await view.rerender({ loading: false, error: 'The resource is locked.' })
    await screen.findByText('The resource is locked.')
    view.unmount()
    await waitFor(() => expect(screen.queryByText('The resource is locked.')).toBeNull(), wait)
  })

  it.each([...pages, ['Cache', CacheSettingsPage, sampleCacheSetting] as const])(
    'fills the %s form with a record that arrives later',
    async (...page) => {
      const [, component, sample] = page
      const view = render(component as typeof PolicySettingsPage)
      expect(view.getByTestId('edit-resource__no-record')).toBeTruthy()
      expect(view.container.textContent).not.toContain(sample.name)
      await view.rerender({ record: { ...sample } as never })
      await fireEvent.update(nameOf(view.container), 'edited')
      await view.rerender({ record: { ...sample, name: 'late-record' } as never })
      await waitFor(() => expect(nameOf(view.container).value).toBe('late-record'))
      await waitFor(() => expect(screen.queryByRole('button', { name: /^Save/ })).toBeNull(), wait)
      const heading = view.container.querySelector('h1.sr-only')
      if (heading) expect(heading.textContent).toContain('late-record')
    }
  )

  it('fills the Protocols form with a record that arrives later', async () => {
    const view = render(ProtocolsPage)
    expect(view.getByTestId('edit-resource__no-record')).toBeTruthy()
    expect(view.queryByRole('switch')).toBeNull()
    await view.rerender({ record: { ...sampleProtocolSettings, useHttps: false } })
    await waitFor(() =>
      expect(
        screen.getByRole('switch', { name: 'HTTPS support' }).getAttribute('aria-checked')
      ).toBe('false')
    )
  })
})

describe('edit-resource settings pages with no account data', () => {
  it('shows the data stream page as nothing to edit with no stream', async () => {
    const view = render(DataStreamPage)
    expect(view.getByTestId('edit-resource__no-record')).toBeTruthy()
    expect(view.container.textContent).not.toContain(sampleDataStream.name)
    await view.rerender({ stream: sampleDataStream })
    await waitFor(() => expect(view.queryByTestId('edit-resource__no-record')).toBeNull())
  })

  it('leaves the environment switcher out with no environments', async () => {
    const view = render({
      render: () =>
        h(ConsoleLayout, null, {
          default: () => h(DeployableSettingsPage, { record: sampleDeployableRecord })
        })
    })
    await screen.findByRole('textbox', { name: 'Name' })
    expect(view.queryByRole('combobox', { name: 'Switch environment' })).toBeNull()
  })

  it('hands Deploy to the app', async () => {
    const view = render(DeployableSettingsPage, { props: { record: sampleDeployableRecord } })
    await fireEvent.click(view.getByRole('button', { name: 'Deploy' }))
    const [[event]] = view.emitted('deploy') as [[Event]]
    expect(event).toBeInstanceOf(Event)
  })
})

describe('edit-resource#DeployableSettings checks', () => {
  const record = (over: Partial<typeof sampleDeployableResource>) => ({
    ...sampleDeployableResource,
    domains: [],
    ...over
  })
  const { protocols } = sampleDeployableResource

  it.each([
    ['HTTP ports', record({ protocols: { ...protocols, httpPorts: [] } }), 'http-ports-message'],
    [
      'Trusted CA certificate',
      record({ mtls: { enabled: true, mode: 'enforce', certificate: '', crl: [] } }),
      'mtls-certificate-message'
    ]
  ])('holds a save with no %s, opens Advanced settings and focuses it', async (name, saved, id) => {
    const view = render(DeployableSettingsPage, { props: { record: saved } })
    const advanced = screen.getByRole('button', { name: 'Advanced settings' })
    expect(advanced.getAttribute('aria-expanded')).toBe('false')
    expect(document.getElementById(id)).toBeNull()
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), 'renamed')
    await fireEvent.click(await screen.findByRole('button', { name: /^Save/ }))
    await waitFor(() => expect(document.activeElement?.getAttribute('aria-label')).toBe(name))
    expect(advanced.getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement?.getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement?.getAttribute('aria-describedby')).toContain(id)
    expect(document.getElementById(id)).not.toBeNull()
    expect(view.emitted('submit')).toBeUndefined()
    await fireEvent.click(screen.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(document.getElementById(id)).toBeNull())
  })

  it('turns mutual authentication off with HTTPS', async () => {
    const view = render(DeployableSettingsPage, {
      props: {
        record: record({
          mtls: { enabled: true, mode: 'enforce', certificate: 'ca-1', crl: [] }
        })
      }
    })
    await fireEvent.click(screen.getByRole('button', { name: 'Advanced settings' }))
    await fireEvent.click(await screen.findByRole('switch', { name: 'HTTPS support' }))
    await fireEvent.click(await screen.findByRole('button', { name: /^Save/ }))
    const [[, values]] = view.emitted('submit') as [[Event, typeof sampleDeployableResource]]
    expect(values.protocols.useHttps).toBe(false)
    expect(values.mtls.enabled).toBe(false)
  })
})

describe('edit-resource#DataStream refusal per connector', () => {
  it.each([
    ['kafka', 'bootstrapServers'],
    ['s3', 'bucket']
  ])('shows why a %s destination was refused on its first field', async (connector, field) => {
    const stream = {
      ...sampleDataStream,
      connector,
      bootstrapServers: 'broker.example.com:9092',
      topic: 'edge-records',
      bucket: 'edge-records',
      region: 'us-east-1',
      accessKey: 'key',
      secretKey: 'secret'
    }
    const view = render(DataStreamPage, { props: { stream, loading: true } })
    await view.rerender({ stream, loading: false, error: 'The destination does not exist.' })
    await screen.findByText('The destination does not exist.')
    await waitFor(() => expect(document.activeElement?.id).toBe(`data-stream-${field}`))
    expect(document.activeElement?.getAttribute('aria-invalid')).toBe('true')
  })
})

describe('edit-resource#Protocols certificate upload', () => {
  const pem = '-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----'
  const partners = { value: 'ca-1', label: 'partners-ca', expires: 'Expires Mar 2027' }

  it('hands the certificate to the app and picks it, then follows the account list', async () => {
    const record = { ...sampleProtocolSettings, mtls: true }
    const view = render(ProtocolsPage, { props: { record, trustedCas: [partners] } })
    await fireEvent.click(screen.getByRole('combobox', { name: 'Trusted CA certificate' }))
    await screen.findByRole('option', { name: /partners-ca/ })
    expect(screen.queryByRole('option', { name: /devices-ca/ })).toBeNull()
    await fireEvent.click(await screen.findByRole('button', { name: 'Upload certificate' }))
    const drawer = await screen.findByRole('dialog', { name: 'Upload certificate' })
    await fireEvent.update(within(drawer).getByRole('textbox', { name: /^Name/ }), 'partners-ca')
    await fireEvent.update(within(drawer).getByRole('textbox', { name: /^Certificate/ }), pem)
    const upload = within(drawer).getByRole('button', { name: /^Upload/ })
    await fireEvent.click(upload)
    await waitFor(() =>
      expect(drawer.textContent).toContain('A certificate with this name already exists.')
    )
    expect(view.emitted('upload-certificate')).toBeUndefined()
    await fireEvent.update(within(drawer).getByRole('textbox', { name: /^Name/ }), 'my-ca')
    await fireEvent.click(upload)
    const [[event, certificate]] = view.emitted('upload-certificate') as [[Event, unknown]]
    expect(event).toBeInstanceOf(Event)
    expect(certificate).toEqual({ name: 'my-ca', pem })

    const stored = { value: 'ca-9', label: 'my-ca', expires: 'Expires Jan 2028' }
    await view.rerender({ record, trustedCas: [partners, stored] })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), wait)
    await fireEvent.click(await screen.findByRole('button', { name: /^Save/ }))
    const [[, values]] = view.emitted('submit') as [[Event, typeof sampleProtocolSettings]]
    expect(values.trustedCa).toBe('ca-9')
    await fireEvent.click(screen.getByRole('combobox', { name: 'Trusted CA certificate' }))
    expect(await screen.findAllByRole('option', { name: /my-ca/ })).toHaveLength(1)
  })
})
