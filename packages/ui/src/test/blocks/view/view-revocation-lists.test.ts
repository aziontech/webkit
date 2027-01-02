import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { REVOCATION_LISTS_COPY } from '../../../../blocks/view/view-revocation-lists/lib/revocation-lists-copy'
import RevocationListDetail from '../../../../blocks/view/view-revocation-lists/parts/revocation-list-detail.vue'
import {
  sampleRevocationListDetail,
  sampleRevocationListPem,
  sampleRevocationLists
} from '../../../../blocks/view/view-revocation-lists/sample'
import DetailExpired from '../../../../blocks/view/view-revocation-lists/variants/detail-expired.vue'
import Empty from '../../../../blocks/view/view-revocation-lists/variants/empty.vue'
import Loading from '../../../../blocks/view/view-revocation-lists/variants/loading.vue'
import Preview from '../../../../blocks/view/view-revocation-lists/variants/preview.vue'
import ViewRevocationLists from '../../../../blocks/view/view-revocation-lists/view-revocation-lists.vue'
import ConfigProvider from '../../../components/layout/config-provider/config-provider.vue'
import { installLeaveGuard, type LeaveGuardHook } from '../../../composables/use-leave-guard'
import { ptBR } from '../../../locales/pt-BR'

const sampleNow = new Date(Date.UTC(2026, 10, 10, 12))
const viewRevocationListsProps = { revocationLists: sampleRevocationLists, now: sampleNow }
const revocationListDetailProps = { list: sampleRevocationListDetail, now: sampleNow }
const rows = () => Array.from(document.body.querySelectorAll<HTMLElement>('[data-focus-row]'))
const rowOf = (name: string) => rows().find((row) => row.textContent?.includes(name))
const button = (root: Element, name: string) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find(
    (el) => el.textContent?.trim() === name || el.getAttribute('aria-label') === name
  )
const dialog = () =>
  waitFor(() => {
    const el = document.body.querySelector<HTMLElement>('[role=dialog], [role=alertdialog]')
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

describe('view/view-revocation-lists block', () => {
  it('computes each status from the next update', async () => {
    render(ViewRevocationLists, { props: viewRevocationListsProps })
    await waitFor(() => expect(rows().length).toBe(5))
    expect(rowOf('partners-crl')!.textContent).toContain('Current')
    expect(rowOf('devices-crl')!.textContent).toContain('Expiring soon')
    expect(rowOf('contractors-crl')!.textContent).toContain('Expired')
    expect(rowOf('legacy-vpn-crl')!.textContent).toContain('Not in use')
    expect(rowOf('partners-crl')!.querySelector('a')!.getAttribute('href')).toBe(
      '/certificate-revocation-lists/7120334'
    )
  })

  it('shows skeleton rows with Download CSV disabled while loading', () => {
    const view = render(Loading)
    expect(view.container.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(view.getByRole('button', { name: 'Download CSV' }).hasAttribute('disabled')).toBe(true)
  })

  it('replaces the table with a danger alert whose Try again emits retry', async () => {
    const view = render(ViewRevocationLists, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain('The API answered 503.')
    expect(view.container.querySelector('table, [role=grid]')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('keeps one Create in the empty card, which opens the drawer', async () => {
    const view = render(Empty)
    await waitFor(() => expect(view.container.textContent).toContain('No revocation lists yet'))
    const creates = view.getAllByRole('button', { name: 'Create revocation list' })
    expect(creates).toHaveLength(1)
    await fireEvent.click(creates[0]!)
    const drawer = await dialog()
    expect(drawer.textContent).toContain('Revocation list (PEM)')
  })

  it('reads the pasted list and emits create with what it read', async () => {
    const view = render(ViewRevocationLists, {
      props: { ...viewRevocationListsProps, createOpen: true, defaultPem: sampleRevocationListPem }
    })
    const drawer = await dialog()
    expect(drawer.textContent).toContain('Acme Partners CA')
    const name = drawer.querySelector<HTMLInputElement>('input')!
    await fireEvent.update(name, 'partners-crl')
    await fireEvent.click(drawer.querySelector<HTMLButtonElement>('button[type=submit]')!)
    await waitFor(() => expect(drawer.textContent).toContain('already'))
    expect(view.emitted('create')).toBeUndefined()
    await fireEvent.update(name, 'partners-2026-11')
    await fireEvent.click(drawer.querySelector<HTMLButtonElement>('button[type=submit]')!)
    const [[, values]] = view.emitted<[Event, Record<string, unknown>]>('create')
    expect(values).toMatchObject({
      name: 'partners-2026-11',
      issuer: 'Acme Partners CA',
      number: '1001',
      revokedCount: 3
    })
  })

  it('refuses a replacement from another issuer and emits replace for the same issuer', async () => {
    const view = render(ViewRevocationLists, {
      props: { ...viewRevocationListsProps, defaultPem: sampleRevocationListPem }
    })
    await waitFor(() => expect(rows().length).toBe(5))
    await menuItem('devices-crl', 'Replace')
    let drawer = await dialog()
    await fireEvent.click(drawer.querySelector<HTMLButtonElement>('button[type=submit]')!)
    await waitFor(() => expect(drawer.textContent).toContain('Acme Devices CA'))
    expect(view.emitted('replace')).toBeUndefined()
    view.unmount()
    const same = render(ViewRevocationLists, {
      props: {
        ...viewRevocationListsProps,
        defaultPem: sampleRevocationListPem,
        replaceKey: '7120334'
      }
    })
    drawer = await dialog()
    await fireEvent.click(drawer.querySelector<HTMLButtonElement>('button[type=submit]')!)
    const [[, payload]] = same.emitted<[Event, { list: { id: string } }]>('replace')
    expect(payload.list.id).toBe('7120334')
  })

  it('names the workloads in the delete dialog and emits delete after the phrase', async () => {
    const view = render(ViewRevocationLists, {
      props: { revocationLists: sampleRevocationLists, now: sampleNow }
    })
    await waitFor(() => expect(rows().length).toBe(5))
    await menuItem('partners-crl', 'Delete')
    const confirm = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
      expect(el).not.toBeNull()
      return el!
    })
    expect(confirm.textContent).toContain('acme-store')
    expect(confirm.textContent).toContain('partner-api')
    await fireEvent.update(confirm.querySelector('input')!, 'partners-crl')
    const submit = button(confirm, 'Delete revocation list')!
    await waitFor(() => expect(submit.hasAttribute('disabled')).toBe(false))
    await fireEvent.click(submit)
    expect(view.emitted<[Event, { id: string }]>('delete')[0]![1].id).toBe('7120334')
  })

  it('computes statuses against the current time when records come without now', async () => {
    const day = 86_400_000
    const base = sampleRevocationLists[0]!
    render(ViewRevocationLists, {
      props: {
        revocationLists: [
          { ...base, id: '1', name: 'fresh-crl', nextUpdate: new Date(Date.now() + 30 * day) },
          { ...base, id: '2', name: 'stale-crl', nextUpdate: new Date(Date.now() - day) }
        ]
      }
    })
    await waitFor(() => expect(rowOf('stale-crl')?.textContent).toContain('Expired'))
    expect(rowOf('fresh-crl')!.textContent).toContain('Current')
  })

  it('opens Replace for a row loaded in server mode', async () => {
    render(ViewRevocationLists, {
      props: {
        now: sampleNow,
        fetch: async () => ({ items: sampleRevocationLists, total: sampleRevocationLists.length })
      }
    })
    await waitFor(() => expect(rows().length).toBe(5))
    await menuItem('devices-crl', 'Replace')
    const drawer = await dialog()
    expect(drawer.textContent).toContain('Replace devices-crl')
  })

  it('closes the drawer once the app saved the list and passes it back', async () => {
    const view = render(Preview)
    await waitFor(() => expect(rows().length).toBe(5))
    await fireEvent.click(view.getAllByRole('button', { name: 'Create revocation list' })[0]!)
    const drawer = await dialog()
    await fireEvent.update(drawer.querySelector<HTMLInputElement>('input')!, 'partners-2026-11')
    await fireEvent.update(drawer.querySelector('textarea')!, sampleRevocationListPem)
    await fireEvent.click(drawer.querySelector<HTMLButtonElement>('button[type=submit]')!)
    await waitFor(() => expect(rowOf('partners-2026-11')).toBeTruthy(), { timeout: 3000 })
    await waitFor(() => expect(document.body.querySelector('[role=dialog]')).toBeNull())
  })

  it('opens the focused row on Enter', async () => {
    const view = render(ViewRevocationLists, { props: viewRevocationListsProps })
    await waitFor(() => expect(rows().length).toBe(5))
    const row = rows()[0]!
    row.focus()
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    const emitted = view.emitted<[Event, { value: string }]>('row-action')
    expect(emitted[0]![1].value).toBe('view')
  })
})

describe('view/view-revocation-lists detail', () => {
  it('warns before the list expires and lists its revoked certificates', async () => {
    const view = render(RevocationListDetail, { props: revocationListDetailProps })
    await waitFor(() => expect(view.container.textContent).toContain('devices-crl'))
    expect(view.container.textContent).toContain('Replace this one when it does')
    expect(view.container.textContent).toContain('Expires in')
    await waitFor(() => expect(view.container.textContent).toContain('Key compromise'))
  })

  it('says the list expired once its next update passed', async () => {
    const view = render(DetailExpired)
    await waitFor(() => expect(view.container.textContent).toContain('This list expired on'))
    expect(view.container.textContent).toContain('still accepted')
  })

  it('shows the revoked-certificate empty state for a list that revokes nothing', async () => {
    const view = render(RevocationListDetail, {
      props: {
        list: { ...sampleRevocationListDetail, revoked: [], revokedCount: 0 },
        now: sampleNow
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('No revoked certificates'))
  })

  it('emits retry, download and delete', async () => {
    const failed = render(RevocationListDetail, { props: { error: 'The API answered 503.' } })
    await fireEvent.click(failed.getByRole('button', { name: 'Try again' }))
    expect(failed.emitted('retry')).toHaveLength(1)
    failed.unmount()
    const view = render(RevocationListDetail, {
      props: { list: sampleRevocationListDetail, now: sampleNow }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Download' }))
    expect(view.emitted('download')).toHaveLength(1)
    view.unmount()
    const deleting = render(RevocationListDetail, {
      props: { ...revocationListDetailProps, deleteOpen: true }
    })
    const confirm = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
      expect(el).not.toBeNull()
      return el!
    })
    await fireEvent.update(confirm.querySelector('input')!, 'devices-crl')
    const submit = button(confirm, 'Delete revocation list')!
    await waitFor(() => expect(submit.hasAttribute('disabled')).toBe(false))
    await fireEvent.click(submit)
    expect(deleting.emitted<[Event, { id: string }]>('delete')[0]![1].id).toBe('7120351')
  })
})

describe('view/view-revocation-lists focus return (A8-B04-6)', () => {
  it('returns focus to the row menu when the drawer closes, in any locale', async () => {
    render(
      defineComponent({
        setup: () => () =>
          h(ConfigProvider, { locale: 'pt-BR', catalogs: { 'pt-BR': ptBR } }, () =>
            h(ViewRevocationLists, viewRevocationListsProps)
          )
      })
    )
    await waitFor(() => expect(rows().length).toBe(5))
    const trigger = document.body.querySelector<HTMLElement>(
      'button[aria-label="Ações de devices-crl"]'
    )!
    expect(trigger).not.toBeNull()
    await fireEvent.click(trigger)
    const item = await waitFor(() => {
      const el = Array.from(document.body.querySelectorAll<HTMLElement>('[role=menuitem]')).find(
        (node) => node.textContent?.trim() === 'Replace'
      )
      expect(el).toBeTruthy()
      return el!
    })
    await fireEvent.click(item)
    const drawer = await dialog()
    await fireEvent.keyDown(drawer, { key: 'Escape' })
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  it('asks before a route change leaves the create drawer with a typed name', async () => {
    const hooks: LeaveGuardHook[] = []
    const uninstall = installLeaveGuard({ beforeEach: (hook: LeaveGuardHook) => hooks.push(hook) })
    try {
      render(ViewRevocationLists, {
        props: {
          ...viewRevocationListsProps,
          createOpen: true,
          defaultPem: sampleRevocationListPem
        }
      })
      const drawer = await dialog()
      const field = drawer.querySelector<HTMLInputElement>('input')!
      await fireEvent.update(field, 'partners-2026-11')
      const leaving = hooks[0]!({ path: '/workloads' }, { path: '/current' })
      const ask = await waitFor(() => {
        const found = document.body.querySelector<HTMLElement>('[role=alertdialog]')
        expect(found).not.toBeNull()
        return found!
      })
      const keep = Array.from(ask.querySelectorAll('button')).find(
        (button) => button.textContent?.trim() === 'Keep editing'
      )!
      await fireEvent.click(keep)
      expect(await leaving).toBe(false)
      expect(field.value).toBe('partners-2026-11')
    } finally {
      uninstall()
    }
  })
})

describe('view/view-revocation-lists save (A9-B07-3, A9-B07-4, A9-B07-10)', () => {
  it('stays open on Escape and hides Close while saving, then keeps the entries with the error', async () => {
    const view = render(ViewRevocationLists, {
      props: { ...viewRevocationListsProps, createOpen: true, defaultPem: sampleRevocationListPem }
    })
    const drawer = await dialog()
    const field = drawer.querySelector<HTMLInputElement>('input')!
    await fireEvent.update(field, 'partners-2026-11')
    await view.rerender({ saving: true })
    await fireEvent.keyDown(drawer, { key: 'Escape' })
    await waitFor(() => expect(button(drawer, 'Close')).toBeFalsy())
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(view.emitted('update:createOpen')).toBeUndefined()
    await view.rerender({ saving: false, saveError: 'The API answered 503.' })
    await waitFor(() => expect(drawer.textContent).toContain('The API answered 503.'))
    expect(field.value).toBe('partners-2026-11')
  })

  it('loads the page again in server mode once a save ends with no error', async () => {
    let calls = 0
    const view = render(ViewRevocationLists, {
      props: {
        now: sampleNow,
        createOpen: true,
        fetch: async () => {
          calls += 1
          return { items: sampleRevocationLists, total: sampleRevocationLists.length }
        }
      }
    })
    await waitFor(() => expect(rows().length).toBe(5))
    const before = calls
    await view.rerender({ saving: true })
    await view.rerender({ saving: false, saveError: 'The API answered 503.' })
    expect(calls).toBe(before)
    await view.rerender({ saving: true, saveError: '' })
    await view.rerender({ saving: false })
    await waitFor(() => expect(calls).toBe(before + 1))
  })

  it('returns focus to Create revocation list after an earlier Replace', async () => {
    const view = render(ViewRevocationLists, { props: viewRevocationListsProps })
    await waitFor(() => expect(rows().length).toBe(5))
    await menuItem('devices-crl', 'Replace')
    await fireEvent.keyDown(await dialog(), { key: 'Escape' })
    await waitFor(() => expect(document.body.querySelector('[role=dialog]')).toBeNull())
    const create = view.getByRole('button', { name: 'Create revocation list' })
    create.focus()
    await fireEvent.click(create)
    const drawer = await dialog()
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true))
    await fireEvent.keyDown(drawer, { key: 'Escape' })
    await waitFor(() => expect(document.body.querySelector('[role=dialog]')).toBeNull())
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(document.activeElement).toBe(create)
  })
})

describe('view/view-revocation-lists refresh and delete copy (A9-B07-5, A9-B07-14)', () => {
  it('keeps the lists on screen while a refresh runs', async () => {
    const view = render(ViewRevocationLists, {
      props: { revocationLists: sampleRevocationLists, now: sampleNow }
    })
    await waitFor(() => expect(rows().length).toBe(5))
    await view.rerender({ loading: true })
    expect(rows().length).toBe(5)
  })

  it('keeps the lists on screen while the server refreshes them', async () => {
    let answer: (() => void) | undefined
    let calls = 0
    const page = { items: sampleRevocationLists, total: sampleRevocationLists.length }
    const view = render(ViewRevocationLists, {
      props: {
        now: sampleNow,
        fetch: () => {
          calls += 1
          return calls === 1
            ? Promise.resolve(page)
            : new Promise<typeof page>((resolve) => (answer = () => resolve(page)))
        }
      }
    })
    await waitFor(() => expect(rows().length).toBe(5))
    await fireEvent.click(view.getByRole('button', { name: /^Refresh/ }))
    await waitFor(() => expect(answer).toBeTypeOf('function'))
    expect(rows().length).toBe(5)
    answer!()
  })

  it('conjugates both verbs of the delete consequence by the count of workloads', () => {
    const { deleteConsequence } = REVOCATION_LISTS_COPY
    expect(deleteConsequence('iot-gateway', 1, '24 certificates', 24)).toBe(
      'iot-gateway stops rejecting the 24 certificates it revokes, and accepts those client certificates again.'
    )
    expect(deleteConsequence('acme-store and partner-api', 2, '1 certificate', 1)).toBe(
      'acme-store and partner-api stop rejecting the 1 certificate it revokes, and accept that client certificate again.'
    )
  })
})

describe('view/view-revocation-lists with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewRevocationLists)
    await waitFor(() => expect(view.container.textContent).toContain('No revocation lists yet'))
    expect(view.container.textContent).not.toContain('devices-crl')
  })

  it('says a left-out list was not found', () => {
    const view = render(RevocationListDetail)
    expect(view.container.textContent).toContain('Revocation list not found')
    expect(view.container.textContent).not.toContain('devices-crl')
  })
})
