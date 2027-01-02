import userEvent from '@testing-library/user-event'
import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import Collapsed from '../../../../examples/upload-progress/collapsed.vue'
import Default from '../../../../examples/upload-progress/default.vue'
import Delete from '../../../../examples/upload-progress/delete.vue'
import Finished from '../../../../examples/upload-progress/finished.vue'
import Move from '../../../../examples/upload-progress/move.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import UploadProgress, { type UploadProgressItem } from './upload-progress.vue'

const running = (): UploadProgressItem[] => [
  { id: '1', name: 'logo.svg', size: 4210, status: 'success' },
  { id: '2', name: 'app.js', size: 2048, status: 'running', progress: 50 },
  { id: '3', name: 'styles.css', status: 'pending' }
]

describe('UploadProgress', () => {
  it('is a named region whose header counts finished files', () => {
    const view = render(UploadProgress, { props: { items: running(), floating: false } })
    const region = view.getByRole('region', { name: 'File transfers' })
    expect(region.getAttribute('data-status')).toBe('running')
    expect(region.getAttribute('data-state')).toBe('open')
    expect(view.getByTestId('upload-progress__title').textContent?.trim()).toBe(
      'Uploading 1 of 3 files'
    )
    expect(view.queryByRole('status')).toBeNull()
    const overall = view.getByRole('progressbar', { name: 'Uploading 1 of 3 files' })
    expect(overall.getAttribute('aria-valuenow')).toBe('50')
    expect(view.getByRole('progressbar', { name: 'app.js progress' })).toBeTruthy()
    expect(view.getByText('Waiting')).toBeTruthy()
  })

  it('counts a failed file at its last progress in the overall bar (A9-V15-2)', async () => {
    const view = render(UploadProgress, { props: { items: running(), floating: false } })
    const overall = () => view.getAllByRole('progressbar')[0]!.getAttribute('aria-valuenow')
    expect(overall()).toBe('50')
    const [done, active, waiting] = running()
    await view.rerender({ items: [done, { ...active, status: 'error' }, waiting] })
    expect(overall()).toBe('50')
    await view.rerender({ items: [done, { ...active, status: 'canceled' }, waiting] })
    expect(overall()).toBe('67')
  })

  it('clamps a row progress outside 0 to 100', () => {
    const view = render(UploadProgress, {
      props: {
        floating: false,
        items: [{ id: '1', name: 'app.js', status: 'running', progress: 120 }]
      }
    })
    expect(
      view.getByRole('progressbar', { name: 'app.js progress' }).getAttribute('aria-valuenow')
    ).toBe('100')
    expect(view.getByTestId('upload-progress__row').textContent).toContain('100%')
  })

  it('states processing on a running row with unknown progress', () => {
    const view = render(UploadProgress, {
      props: {
        items: [{ id: '1', name: 'archive.zip', size: 2048, status: 'running' }],
        floating: false
      }
    })
    expect(view.getByText(/Processing/)).toBeTruthy()
  })

  it('emits cancel for one file and for all', async () => {
    const view = render(UploadProgress, { props: { items: running(), floating: false } })
    await fireEvent.click(view.getByRole('button', { name: 'Cancel app.js' }))
    await fireEvent.click(view.getByRole('button', { name: 'Cancel all' }))
    const cancels = view.emitted('cancel') as [Event, string?][]
    expect(cancels).toHaveLength(2)
    expect(cancels[0]![0]).toBeInstanceOf(MouseEvent)
    expect(cancels[0]![1]).toBe('2')
    expect(cancels[1]![0]).toBeInstanceOf(MouseEvent)
    expect(cancels[1]).toHaveLength(1)
  })

  it('turns into the outcome with retry and close when finished', async () => {
    const view = render(Finished)
    const region = view.getByRole('region')
    expect(region.getAttribute('data-status')).toBe('error')
    expect(view.getByTestId('upload-progress__title').textContent?.trim()).toBe(
      '3 files uploaded, 1 failed'
    )
    expect(view.getByRole('img', { name: 'Failed' })).toBeTruthy()
    expect(view.getByText('Connection lost')).toBeTruthy()
    expect(view.getByRole('button', { name: 'Try intro.mp4 again' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Try failed again' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Open folder' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Close' })).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Cancel all' })).toBeNull()
  })

  it('says a file failed when its row carries no reason, and drops a leftover one', () => {
    const view = render(UploadProgress, {
      props: {
        items: [
          { id: '1', name: 'app.js', status: 'error' },
          { id: '2', name: 'logo.svg', status: 'running', progress: 20, error: 'Connection lost' }
        ],
        floating: false
      }
    })
    const [failedRow, runningRow] = view.getAllByTestId('upload-progress__row')
    expect(failedRow!.textContent).toContain('Failed')
    expect(failedRow!.querySelector('.az-circle-x')).not.toBeNull()
    expect(runningRow!.textContent).toContain('20%')
    expect(runningRow!.textContent).not.toContain('Connection lost')
  })

  it('ends a fully canceled transfer as canceled, never as a success', async () => {
    const items = running().map((item) => ({ ...item, status: 'canceled' as const }))
    const view = render(UploadProgress, { props: { items, floating: false } })
    expect(view.getByRole('region').getAttribute('data-status')).toBe('canceled')
    expect(view.getByTestId('upload-progress__title').textContent?.trim()).toBe('Canceled')
    expect(view.getByRole('img', { name: 'Canceled' }).getAttribute('data-severity')).toBe(
      'neutral'
    )
    await view.rerender({ items: [{ ...items[0]!, status: 'success' }, ...items.slice(1)] })
    expect(view.getByRole('region').getAttribute('data-status')).toBe('success')
    expect(view.getByTestId('upload-progress__title').textContent?.trim()).toBe('1 file uploaded')
  })

  describe('focus stays in the card when its button goes away', () => {
    const settle = (
      items: UploadProgressItem[],
      status: UploadProgressItem['status'],
      id?: string
    ) => items.map((item) => (id === undefined || item.id === id ? { ...item, status } : item))
    const failedItems = (): UploadProgressItem[] => [
      { id: 'x', name: 'x.bin', status: 'error', error: 'Connection lost' }
    ]

    it.each([
      ['a row Cancel', running, 'Cancel app.js', 'canceled', '2', 'Hide files'],
      ['a row Try again', failedItems, 'Try x.bin again', 'pending', 'x', 'Cancel x.bin'],
      ['Cancel all', running, 'Cancel all', 'canceled', undefined, 'Hide files'],
      ['Try failed again', failedItems, 'Try failed again', 'pending', undefined, 'Hide files']
    ] as const)('%s', async (_, items, pressed, status, id, landed) => {
      const view = render(UploadProgress, { props: { items: items(), floating: false } })
      const button = view.getByRole('button', { name: pressed })
      button.focus()
      await userEvent.setup().keyboard('{Enter}')
      expect(document.activeElement).toBe(button)
      await view.rerender({ items: settle(items(), status, id) })
      expect(document.activeElement).toBe(view.getByRole('button', { name: landed }))
    })

    it('leaves focus alone when it is elsewhere', async () => {
      const view = render(UploadProgress, { props: { items: running(), floating: false } })
      ;(document.activeElement as HTMLElement | null)?.blur()
      await view.rerender({ items: settle(running(), 'canceled') })
      expect(document.activeElement).toBe(document.body)
    })
  })

  it('never claims success before any file is listed', () => {
    const view = render(UploadProgress, { props: { items: [], floating: false } })
    const region = view.getByRole('region', { name: 'File transfers' })
    expect(region.getAttribute('data-status')).toBe('running')
    expect(region.querySelector('[data-slot="outcome-icon"]')).toBeNull()
    expect(view.queryByRole('button', { name: 'Close' })).toBeNull()
    expect(view.getByTestId('upload-progress__title').textContent).not.toMatch(/uploaded/)
  })

  it('colours the row error with the danger text and mark tokens', () => {
    const view = render(Finished)
    const message = view.getByText('Connection lost').parentElement!
    expect(message.classList.contains('text-(--text-danger)')).toBe(true)
    expect(message.querySelector('.az-circle-x')!.classList.contains('text-(--danger-mark)')).toBe(
      true
    )
    expect(message.outerHTML).not.toContain('-foreground')
  })

  it('draws the success mark in the box and glyph size of a small IconButton', () => {
    const view = render(UploadProgress, { props: { items: running(), floating: false } })
    const mark = view.container.querySelector<HTMLElement>('.az-check')!.parentElement!
    const cancel = view.getAllByTestId('upload-progress__cancel')[0]!
    expect(mark.getAttribute('aria-hidden')).toBe('true')
    expect(mark.classList.contains('size-7')).toBe(true)
    expect(cancel.getAttribute('data-size')).toBe('small')
    expect(mark.classList.contains('text-button-md')).toBe(true)
  })

  it('emits retry and close', async () => {
    const items: UploadProgressItem[] = [
      { id: 'x', name: 'x.bin', status: 'error', error: 'Connection lost' }
    ]
    const view = render(UploadProgress, { props: { items, floating: false } })
    await fireEvent.click(view.getByRole('button', { name: 'Try x.bin again' }))
    await fireEvent.click(view.getByRole('button', { name: 'Try failed again' }))
    await fireEvent.click(view.getByRole('button', { name: 'Close' }))
    const retries = view.emitted('retry') as [Event, string?][]
    expect(retries).toHaveLength(2)
    expect(retries[0]![0]).toBeInstanceOf(MouseEvent)
    expect(retries[0]![1]).toBe('x')
    expect(retries[1]![0]).toBeInstanceOf(MouseEvent)
    expect(retries[1]).toHaveLength(1)
    const closes = view.emitted('close') as [Event][]
    expect(closes).toHaveLength(1)
    expect(closes[0]![0]).toBeInstanceOf(MouseEvent)
  })

  it('emits cancel with the event first when activated from the keyboard', async () => {
    const user = userEvent.setup()
    const view = render(UploadProgress, { props: { items: running(), floating: false } })
    view.getByRole('button', { name: 'Cancel app.js' }).focus()
    await user.keyboard('{Enter}')
    const cancels = view.emitted('cancel') as [Event, string?][]
    expect(cancels).toHaveLength(1)
    expect(cancels[0]![0]).toBeInstanceOf(Event)
    expect(cancels[0]![1]).toBe('2')
  })

  it.each([
    ['Default', Default, 'Uploading 1 of 4 files'],
    ['Move', Move, 'Moving 1 of 3 files'],
    ['Delete', Delete, 'Deleting 1 of 3 files']
  ] as const)(
    'names the operation its name says in the %s example, with the list open',
    (_, example, title) => {
      const view = render(example)
      expect(view.getByTestId('upload-progress__title').textContent?.trim()).toBe(title)
      expect(view.getByTestId('upload-progress').getAttribute('data-state')).toBe('open')
      expect(view.getByTestId('upload-progress').getAttribute('data-status')).toBe('running')
    }
  )

  it('collapses the list with the toggle', async () => {
    const view = render(Collapsed)
    const toggle = view.getByRole('button', { name: 'Show files' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    const list = document.getElementById(toggle.getAttribute('aria-controls') ?? '')
    expect(list?.style.display).toBe('none')
    expect(view.getByTestId('upload-progress').getAttribute('data-state')).toBe('closed')
    expect(view.getByTestId('upload-progress__title').textContent?.trim()).toBe(
      'Uploading 1 of 3 files'
    )
    await fireEvent.click(toggle)
    expect(view.getByRole('button', { name: 'Hide files' }).getAttribute('aria-expanded')).toBe(
      'true'
    )
    expect(list?.style.display).toBe('')
  })

  it('v-model:open drives the list and emits update:open', async () => {
    const { emitted, getByRole, rerender, getByTestId } = render(UploadProgress, {
      props: { items: running(), floating: false, open: true }
    })
    await fireEvent.click(getByRole('button', { name: 'Hide files' }))
    expect(emitted()['update:open']).toEqual([[false]])
    expect(emitted()['update:expanded']).toBeUndefined()
    await rerender({ open: false })
    expect(getByTestId('upload-progress').getAttribute('data-state')).toBe('closed')
  })

  it('starts open when the model is unbound', () => {
    const { getByRole } = render(UploadProgress, { props: { items: running(), floating: false } })
    expect(getByRole('button', { name: 'Hide files' }).getAttribute('aria-expanded')).toBe('true')
  })

  it('ignores the removed collapsed model', () => {
    const view = render(UploadProgress, {
      props: { items: running(), floating: false, collapsed: true } as never
    })
    expect(view.getByRole('button', { name: 'Hide files' }).getAttribute('aria-expanded')).toBe(
      'true'
    )
  })

  it('mounts a long transfer in chunks, not every row at once', () => {
    const items: UploadProgressItem[] = Array.from({ length: 1000 }, (_, i) => ({
      id: `f${i}`,
      name: `asset-${i}.png`,
      status: 'running',
      progress: 10
    }))
    const view = render(UploadProgress, { props: { items, floating: false } })
    const rows = view.getAllByTestId('upload-progress__row')
    expect(rows.length).toBeLessThan(1000)
    expect(view.container.querySelector('[data-chunk]')).not.toBeNull()
  })

  it('floats by default and renders in the flow when asked', () => {
    const floating = render(UploadProgress, { props: { items: running() } })
    expect(floating.getByRole('region').hasAttribute('data-floating')).toBe(true)
    floating.unmount()
    const inline = render(UploadProgress, { props: { items: running(), floating: false } })
    expect(inline.getByRole('region').hasAttribute('data-floating')).toBe(false)
  })

  it('reads the active locale', () => {
    const Host = defineComponent({
      render: () =>
        h(
          ConfigProvider,
          { locale: 'pt-BR', catalogs: LOCALES },
          { default: () => h(UploadProgress, { items: running(), floating: false }) }
        )
    })
    const view = render(Host)
    expect(view.getByRole('region', { name: 'Transferências de arquivos' })).toBeTruthy()
    expect(view.getByTestId('upload-progress__title').textContent?.trim()).toBe(
      'Enviando 1 de 3 arquivos'
    )
  })

  it('speaks each new header through the page announcer', async () => {
    const view = render(UploadProgress, { props: { items: running(), floating: false } })
    await view.rerender({
      items: running().map((item) => ({ ...item, status: 'success', progress: 100 }))
    })
    await expect
      .poll(() => document.querySelector('[data-azion-announcer]')?.textContent)
      .toBe('3 files uploaded')
  })

  it('anchors at the inline end under rtl', () => {
    const view = render(UploadProgress, { props: { items: running() }, attrs: { dir: 'rtl' } })
    const region = view.getByRole('region')
    expect(region.getAttribute('dir')).toBe('rtl')
    expect(region.className).toContain('end-(--spacing-md)')
    expect(region.className).not.toMatch(/\bright-/)
  })

  it('isolates each row size and status as one run under rtl', () => {
    const view = render(UploadProgress, { props: { items: running() }, attrs: { dir: 'rtl' } })
    const size = view.getByText(/^4\.1 kB/)
    expect(size.tagName).toBe('BDI')
  })

  it('has no axe violations', async () => {
    for (const example of [Default, Move, Delete, Finished, Collapsed]) {
      const view = render(example)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })

  describe('slot presence', () => {
    it('follows a v-if slot that appears and disappears after mount', async () => {
      const shown = ref(false)
      const { queryByTestId } = render({
        components: { UploadProgress },
        setup: () => ({ shown, items: [{ id: '1', name: 'a.txt', status: 'success' }] }),
        template: `<UploadProgress :items="items"><template v-if="shown" #actions><span data-testid="probe">Slotted</span></template></UploadProgress>`
      })
      expect(queryByTestId('probe')).toBeNull()

      shown.value = true
      await nextTick()
      expect(queryByTestId('probe')).not.toBeNull()
      expect(queryByTestId('probe')).not.toBeNull()

      shown.value = false
      await nextTick()
      expect(queryByTestId('probe')).toBeNull()
      expect(queryByTestId('probe')).toBeNull()
    })
  })
})
