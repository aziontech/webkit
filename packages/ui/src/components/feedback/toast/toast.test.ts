import { render, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent as keyboardUser } from 'vitest/browser'
import { createApp, defineComponent, h, nextTick } from 'vue'

import Closable from '../../../../examples/toast/closable.vue'
import DangerExample from '../../../../examples/toast/danger.vue'
import Default from '../../../../examples/toast/default.vue'
import InfoExample from '../../../../examples/toast/info.vue'
import LoadingExample from '../../../../examples/toast/loading.vue'
import ProgressExample from '../../../../examples/toast/progress.vue'
import SuccessExample from '../../../../examples/toast/success.vue'
import WarningExample from '../../../../examples/toast/warning.vue'
import WithAction from '../../../../examples/toast/with-action.vue'
import WithDescription from '../../../../examples/toast/with-description.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { tabbableIn } from '../../../utils/tabbable'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import { useToastHolds } from './composables/use-toast-holds'
import type { ToastStore } from './composables/use-toast-store'
import Toast, { toast, Toaster, ToastPlugin, useToast, useToastStore } from './index'
import { edgeInset } from './lib/toast-layout'
import ToastAction from './toast-action/toast-action.vue'
import ToastClose from './toast-close/toast-close.vue'
import ToastDescription from './toast-description/toast-description.vue'
import ToastItem from './toast-item/toast-item.vue'
import ToastTitle from './toast-title/toast-title.vue'

// The store (`toastStore`) is a module-level singleton driven by the imperative
// `toast()` — and only ONE mounted <Toaster> renders the stack (registerToaster).
// So each test clears the stack, unmounts its Toaster, and waits a frame before
// asserting on the freshly Teleported region in document.body.
afterEach(async () => {
  toast.dismiss()
  await nextTick()
})

/**
 * Mount a single <Toaster> (default slot rendering the built-in ToastItem body)
 * and let it register + render. `duration: 0` on raised toasts keeps them until
 * dismissed so assertions are not racing the auto-dismiss timer.
 */
const mountToaster = async (props: Record<string, unknown> = {}) => {
  const utils = render(Toaster, { props })
  await nextTick() // onMounted -> activate(); v-if="isActive" flips true
  await nextTick()
  return utils
}

/** The region container is Teleported to <body>; query it there, not the utils container. */
const regionFor = async (position: string) => {
  await nextTick()
  await nextTick()
  return document.body.querySelector<HTMLElement>(`[data-testid="toast__${position}"]`)
}

describe('Toast', () => {
  describe('composition and imperative store', () => {
    describe('compound API (Object.assign dot-notation)', () => {
      it('attaches every public sub-component to the root compound', () => {
        expect(Toast).toBe(Toaster)
        expect(Toast.Item).toBe(ToastItem)
        expect(Toast.Title).toBe(ToastTitle)
        expect(Toast.Description).toBe(ToastDescription)
        expect(Toast.Action).toBe(ToastAction)
        expect(Toast.Close).toBe(ToastClose)
      })

      it('attaches only the parts, not the root under a second name', () => {
        const members = Object.keys(Toast).filter((key) => /^[A-Z]/.test(key))
        expect(members.sort()).toEqual(['Action', 'Close', 'Description', 'Item', 'Title'])
      })

      it('exposes the imperative toast fn and its composables as named exports', () => {
        // useToast() / useToastStore() return the same singletons the Toaster injects.
        expect(typeof toast).toBe('function')
        expect(useToast()).toBe(toast)
        expect(typeof useToastStore().add).toBe('function')
        expect(typeof useToastStore().dismiss).toBe('function')
      })
    })

    describe('imperative store drives the Teleported region', () => {
      it('renders a raised toast into a region Teleported to document.body', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })

        toast('Event has been created', { description: 'Sunday, December 03, 2023' })
        const region = await regionFor('bottom-end')

        expect(region).not.toBeNull()
        // data-position mirrors the effective corner (source: regionStyle / template).
        expect(region!.getAttribute('data-position')).toBe('bottom-end')
        const scope = within(region!)
        expect(scope.getByText('Event has been created')).toBeTruthy()
        expect(scope.getByText('Sunday, December 03, 2023')).toBeTruthy()
      })

      it('renders through the built-in sub-components (ToastItem role + title/description testids)', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })

        toast('Saved', { description: 'All changes persisted' })
        const region = await regionFor('bottom-end')
        const scope = within(region!)

        const item = scope.getByTestId('toast-item')
        expect(item.hasAttribute('role')).toBe(false)
        expect(item.getAttribute('data-severity')).toBe('neutral')
        expect(scope.getByTestId('toast-title').textContent).toContain('Saved')
        expect(scope.getByTestId('toast-description').textContent).toContain(
          'All changes persisted'
        )
      })

      it('toast() returns an id that toast.dismiss(id) can remove', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })

        const id = toast('Removable')
        expect(typeof id).toBe('string')
        let region = await regionFor('bottom-end')
        expect(within(region!).getByText('Removable')).toBeTruthy()

        toast.dismiss(id)
        // Item stays in DOM through the exit transition, then unmounts.
        await vi.waitFor(() => {
          region = document.body.querySelector('[data-testid="toast__bottom-end"]')
          expect(region === null || within(region).queryByText('Removable') === null).toBe(true)
        })
      })
    })

    describe('typed variants map to data-severity, with no nested live role (source: ToastItem)', () => {
      it.each([
        ['success', 'success'],
        ['info', 'info'],
        ['warning', 'warning'],
        ['error', 'danger']
      ] as const)(
        'toast.%s renders data-severity=%s with no nested live role',
        async (fn, severity) => {
          await mountToaster({ position: 'bottom-end', duration: 0 })
          ;(toast as unknown as Record<string, (m: string, o?: object) => string>)[fn](
            `${fn} message`
          )
          const region = await regionFor('bottom-end')
          const scope = within(region!)

          const item = scope.getByTestId('toast-item')
          expect(item.getAttribute('data-severity')).toBe(severity)
          expect(item.hasAttribute('data-type')).toBe(false)
          expect(item.hasAttribute('role')).toBe(false)
          expect(scope.getByText(`${fn} message`)).toBeTruthy()
        }
      )

      it('toast.loading persists (duration 0)', async () => {
        // toast.loading forces duration: 0 (source: toastFn.loading).
        await mountToaster({ position: 'bottom-end' })

        toast.loading('Working…')
        const region = await regionFor('bottom-end')
        const scope = within(region!)

        const item = scope.getByTestId('toast-item')
        expect(item.getAttribute('data-severity')).toBe('neutral')
        expect(item.hasAttribute('data-loading')).toBe(true)
        expect(scope.getByText('Working…')).toBeTruthy()
      })

      it('toast.promise drops loading and takes the outcome severity when it settles', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })
        let resolve: (value: string) => void = () => {}
        toast.promise(new Promise<string>((r) => (resolve = r)), {
          loading: 'Deploying',
          success: 'Deployed',
          error: 'Failed'
        })
        const region = await regionFor('bottom-end')
        const item = within(region!).getByTestId('toast-item')
        expect(item.hasAttribute('data-loading')).toBe(true)
        resolve('ok')
        await vi.waitFor(() => {
          const settled = within(region!).getByTestId('toast-item')
          expect(settled.hasAttribute('data-loading')).toBe(false)
          expect(settled.getAttribute('data-severity')).toBe('success')
        })
      })
    })

    describe('inline action (ToastAction) fires the option onClick', () => {
      it('clicking the action button invokes action.onClick and shows the label', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })
        const onClick = vi.fn()

        toast('Event has been created', { action: { label: 'Undo', onClick } })
        const region = await regionFor('bottom-end')
        const scope = within(region!)

        // ToastAction renders a Button with the label; find and click it.
        const actionBtn = scope.getByTestId('toast-action')
        expect(actionBtn.textContent).toContain('Undo')
        actionBtn.click()

        expect(onClick).toHaveBeenCalledTimes(1)
        // Payload is the MouseEvent (ToastAction emits click[event]).
        expect(onClick.mock.calls[0][0]).toBeInstanceOf(MouseEvent)
      })

      it('renders up to two actions from `actions`, each firing its own onClick', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })
        const onEdit = vi.fn()
        const onRedeploy = vi.fn()

        toast.error('Deploy failed', {
          action: { label: 'Ignored', onClick: () => {} },
          actions: [
            { label: 'Edit', onClick: onEdit },
            { label: 'Redeploy', onClick: onRedeploy },
            { label: 'Third', onClick: () => {} }
          ]
        })
        const region = await regionFor('bottom-end')
        const buttons = within(region!).getAllByTestId('toast-action')
        expect(buttons.map((button) => button.textContent?.trim())).toEqual(['Edit', 'Redeploy'])
        buttons[1].click()
        expect(onRedeploy).toHaveBeenCalledTimes(1)
        expect(onEdit).not.toHaveBeenCalled()
      })

      it('puts the actions in a row under the text and keeps the close control apart', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0, closable: true })

        toast.success('Payload Limit is installed on storefront.', {
          description: 'It runs from the next request to the application.',
          actions: [
            { label: 'Configure', onClick: () => {} },
            { label: 'Open application', onClick: () => {} }
          ]
        })
        const region = await regionFor('bottom-end')
        const scope = within(region!)
        const row = scope.getByTestId('toast__actions')
        const description = scope.getByTestId('toast-description')

        expect(within(row).getAllByTestId('toast-action')).toHaveLength(2)
        expect(row.parentElement).toBe(description.parentElement)
        expect(row.contains(scope.getByTestId('toast-close'))).toBe(false)
        expect(
          description.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy()
      })

      it('renders no actions row when the toast has no action', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })

        toast('Saved')
        const region = await regionFor('bottom-end')
        expect(within(region!).queryByTestId('toast__actions')).toBeNull()
      })
    })

    describe('close control (ToastClose) dismisses the toast', () => {
      it('shows a close control only when closable and dismisses on click', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0, closable: true })
        const onClose = vi.fn()

        toast('Closable toast', { onClose })
        let region = await regionFor('bottom-end')
        const scope = within(region!)

        const closeBtn = scope.getByTestId('toast-close')
        // IconButton renders an accessible name (source: ariaLabel="Close notification").
        expect(closeBtn.getAttribute('aria-label')).toBe('Close notification')
        closeBtn.click()

        // dismiss -> store.remove -> onClose invoked, then card unmounts after exit.
        await vi.waitFor(() => {
          expect(onClose).toHaveBeenCalledTimes(1)
          region = document.body.querySelector('[data-testid="toast__bottom-end"]')
          expect(region === null || within(region).queryByText('Closable toast') === null).toBe(
            true
          )
        })
      })

      it('renders no close control when closable is false (default)', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })

        toast('No close here')
        const region = await regionFor('bottom-end')

        expect(within(region!).queryByTestId('toast-close')).toBeNull()
      })

      it('honours a per-toast closable over a Toaster that closes nothing', async () => {
        // Source: `item.entry.closable ?? closable` — the per-toast option wins.
        // It only can if the region's projection of the store entry carries
        // `closable`; when it did not, this option was silently inert.
        await mountToaster({ position: 'bottom-end', duration: 0, closable: false })

        toast.error('Deployment failed', { closable: true })
        const region = await regionFor('bottom-end')
        const scope = within(region!)

        expect(scope.getByText('Deployment failed')).toBeTruthy()
        expect(scope.getByTestId('toast-close')).toBeTruthy()
      })

      it('keeps a per-toast closable through an in-place update', async () => {
        // The async pattern: a `loading` toast is raised first and only becomes
        // closable when it settles into its error state under the SAME id.
        await mountToaster({ position: 'bottom-end', duration: 0, closable: false })

        const id = toast.loading('Deploying…')
        let region = await regionFor('bottom-end')
        expect(within(region!).queryByTestId('toast-close')).toBeNull()

        useToastStore().update(id, {
          severity: 'danger',
          message: 'Deployment failed',
          duration: 0,
          closable: true
        })
        region = await regionFor('bottom-end')

        expect(within(region!).getByTestId('toast-close')).toBeTruthy()
      })
    })

    describe('per-toast position overrides the Toaster default', () => {
      it('anchors a toast to its own corner (source: entry.position ?? props.position)', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })

        toast('Top-start toast', { position: 'top-start' })
        const region = await regionFor('top-start')

        expect(region).not.toBeNull()
        expect(region!.getAttribute('data-position')).toBe('top-start')
        expect(within(region!).getByText('Top-start toast')).toBeTruthy()
      })
    })

    describe('consumer attributes', () => {
      it('land on the first region only, so an id is never repeated', async () => {
        render(Toaster, {
          props: { position: 'bottom-end', duration: 0 },
          attrs: { id: 'app-toasts' }
        })
        await nextTick()
        await nextTick()

        toast('Bottom-end toast')
        toast('Top-start toast', { position: 'top-start' })
        await regionFor('top-start')

        const regions = document.body.querySelectorAll('[data-toast-region]')
        expect(regions.length).toBeGreaterThan(1)
        expect(document.body.querySelectorAll('#app-toasts')).toHaveLength(1)
        expect(regions[0]!.id).toBe('app-toasts')
      })
    })

    describe('start and end follow the reading direction', () => {
      afterEach(() => document.documentElement.removeAttribute('dir'))

      it('anchors bottom-end to the right edge in ltr', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })
        const region = await regionFor('bottom-end')
        expect(region!.style.right).toBe(edgeInset('right'))
        expect(region!.style.left).toBe('auto')
        const start = await regionFor('bottom-start')
        expect(start!.style.left).toBe(edgeInset('left'))
      })

      it('keeps the stack clear of the safe-area insets on a notched phone', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })
        const bottom = await regionFor('bottom-end')
        expect(bottom!.style.bottom).toContain('env(safe-area-inset-bottom)')
        expect(bottom!.style.right).toContain('env(safe-area-inset-right)')
        const top = await regionFor('top-start')
        expect(top!.style.top).toBe('max(var(--spacing-md), env(safe-area-inset-top))')
      })

      it('mirrors to the left edge when the document is rtl', async () => {
        document.documentElement.setAttribute('dir', 'rtl')
        await mountToaster({ position: 'bottom-end', duration: 0 })
        const region = await regionFor('bottom-end')
        expect(region!.getAttribute('data-position')).toBe('bottom-end')
        expect(region!.style.left).toBe(edgeInset('left'))
        expect(region!.style.right).toBe('auto')
        const start = await regionFor('top-start')
        expect(start!.style.right).toBe(edgeInset('right'))
      })

      it('mirrors under an rtl ConfigProvider', async () => {
        render(
          defineComponent({
            setup: () => () =>
              h(ConfigProvider, { dir: 'rtl' }, () =>
                h(Toaster, { position: 'bottom-end', duration: 0 })
              )
          })
        )
        await nextTick()
        const region = await regionFor('bottom-end')
        expect(region!.getAttribute('dir')).toBe('rtl')
        expect(region!.style.left).toBe(edgeInset('left'))
        expect(region!.style.right).toBe('auto')
      })
    })

    describe('provide/inject — the injected store is the imperative singleton', () => {
      it('a bespoke default-slot body reads the same store the toast() fn drives', async () => {
        // Consumer slot proves provide(ToastInjectionKey, store) surfaces the same
        // reactive stack — and injecting via useToastStore() returns that singleton.
        const Consumer = defineComponent({
          components: { Toaster },
          setup() {
            const store = useToastStore()
            return { store }
          },
          template: `
          <Toaster :duration="0">
            <template #default="{ toast: entry, dismiss }">
              <button
                :data-testid="'slot-' + entry.id"
                @click="dismiss"
              >slot:{{ entry.message }} (of {{ store.toasts.length }})</button>
            </template>
          </Toaster>
        `
        })
        render(Consumer)
        await nextTick()
        await nextTick()

        toast('via imperative fn', { position: 'bottom-end' })
        const region = await regionFor('bottom-end')
        const scope = within(region!)

        // Slot content came from the injected store's entry, and the store length
        // reflects the imperatively-added toast -> provide/inject delivered it.
        const slotBtn = await vi.waitFor(() => {
          const el = scope.getByText(/^slot:via imperative fn/)
          expect(el).toBeTruthy()
          return el
        })
        expect(slotBtn.textContent).toContain('(of 1)')

        // The slot's `dismiss` closure drives the SAME store: clicking removes it.
        slotBtn.click()
        await vi.waitFor(() => {
          const r = document.body.querySelector('[data-testid="toast__bottom-end"]')
          expect(
            r === null || within(r as HTMLElement).queryByText(/^slot:via imperative fn/) === null
          ).toBe(true)
        })
      })
    })

    describe('update in place (store.update via toast id)', () => {
      it('re-raising with the same id replaces the entry in place', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0 })

        const id = toast('First message', { id: 'fixed-id' })
        let region = await regionFor('bottom-end')
        expect(within(region!).getByText('First message')).toBeTruthy()

        // Same id -> add() splices in place; useToastStore().update also works.
        useToastStore().update(id, { message: 'Second message' })
        region = await regionFor('bottom-end')
        await vi.waitFor(() => {
          expect(within(region!).getByText('Second message')).toBeTruthy()
          expect(within(region!).queryByText('First message')).toBeNull()
        })
      })
    })

    describe('accessibility (axe on the Teleported region)', () => {
      it('the rendered toast region has no WCAG violations', async () => {
        await mountToaster({ position: 'bottom-end', duration: 0, closable: true })

        toast.success('Event has been created', {
          description: 'Sunday, December 03, 2023',
          action: { label: 'Undo', onClick: () => {} }
        })
        const region = await regionFor('bottom-end')
        expect(region).not.toBeNull()

        await expectNoA11yViolations(region!)
      })
    })

    describe('documented examples smoke', () => {
      it('Default story mounts a Toaster and its trigger button', async () => {
        const { container } = render(Default)
        await nextTick()

        expect(within(container as HTMLElement).getByText('Delete application')).toBeTruthy()
      })
    })

    describe('each example raises the toast its name says', () => {
      const raise = async (example: unknown) => {
        const view = render(example as Parameters<typeof render>[0])
        await nextTick()
        await nextTick()
        ;(view.container.querySelector('[data-testid="button"]') as HTMLElement).click()
        let item: HTMLElement | null = null
        await vi.waitFor(() => {
          item = document.body.querySelector<HTMLElement>('[data-testid="toast-item"]')
          expect(item).toBeTruthy()
        })
        return item as unknown as HTMLElement
      }

      it.each([
        ['Default', Default, 'neutral', 'Application deleted'],
        ['Info', InfoExample, 'info', 'Maintenance on March 4'],
        ['Success', SuccessExample, 'success', 'Deployment finished'],
        ['Warning', WarningExample, 'warning', 'Request limit at 90%'],
        ['Danger', DangerExample, 'danger', 'Deploy failed']
      ] as const)(
        'the %s example raises a %s toast with a message that fits it',
        async (_, example, severity, title) => {
          const item = await raise(example)
          expect(item.getAttribute('data-severity')).toBe(severity)
          expect(item.hasAttribute('data-loading')).toBe(false)
          expect(item.textContent).toContain(title)
        }
      )

      it('the Loading example raises a neutral toast with a spinner that stays', async () => {
        const item = await raise(LoadingExample)
        expect(item.getAttribute('data-severity')).toBe('neutral')
        expect(item.hasAttribute('data-loading')).toBe(true)
        expect(item.textContent).toContain('Deploying acme-store')
      })

      it('the Progress example raises a toast with a progress bar named by its message', async () => {
        const item = await raise(ProgressExample)
        expect(
          document.body.querySelector('[role="progressbar"]')?.getAttribute('aria-label')
        ).toBe('Uploading site-assets.zip')
        expect(item.textContent).toContain('Cancel')
      })

      it('the WithDescription example raises a title and a description line', async () => {
        const item = await raise(WithDescription)
        expect(within(item).getByTestId('toast-title').textContent).toContain('Cache purge started')
        expect(within(item).getByTestId('toast-description')).toBeTruthy()
      })

      it('the WithAction example raises an Undo action', async () => {
        const item = await raise(WithAction)
        expect(within(item).getByRole('button', { name: 'Undo' })).toBeTruthy()
      })

      it('the Closable example raises a toast with a close control', async () => {
        const item = await raise(Closable)
        expect(within(item).getByTestId('toast-close')).toBeTruthy()
      })
    })

    describe('ToastPlugin (service mode)', () => {
      it('app.use(ToastPlugin) auto-mounts the region, renders toasts, and tears down on unmount', async () => {
        const app = createApp(defineComponent({ template: '<div />' }))
        app.use(ToastPlugin, { position: 'bottom-end' })
        const root = document.createElement('div')
        document.body.appendChild(root)
        app.mount(root)
        await nextTick()
        await nextTick()

        // The plugin mounted the region itself — no manual Toaster anywhere.
        expect(document.body.querySelector('[data-azion-toaster]')).not.toBeNull()

        toast('Raised through the service', { duration: 0 })
        const region = await regionFor('bottom-end')
        expect(region).not.toBeNull()
        expect(within(region!).getByText('Raised through the service')).toBeTruthy()

        // Unmounting the app removes the auto-mounted host (and its region with it).
        app.unmount()
        root.remove()
        await nextTick()
        expect(document.body.querySelector('[data-azion-toaster]')).toBeNull()
      })

      it('a second Toaster beside the plugin adds no region and leaves the plugin defaults alone', async () => {
        const app = createApp(defineComponent({ template: '<div />' }))
        app.use(ToastPlugin, { position: 'bottom-end', duration: 6000 })
        const root = document.createElement('div')
        document.body.appendChild(root)
        app.mount(root)
        const second = render(Toaster, { props: { position: 'top-start', duration: 1000 } })
        await nextTick()
        await nextTick()

        toast('One region')
        await regionFor('bottom-end')
        expect(document.body.querySelectorAll('[data-testid="toast__live-polite"]')).toHaveLength(1)
        expect(
          document.body.querySelectorAll('[data-testid="toast__live-assertive"]')
        ).toHaveLength(1)
        expect(document.body.querySelectorAll('[data-toast-region][role="region"]')).toHaveLength(1)
        expect(useToastStore().toasts[0]?.duration).toBe(6000)

        second.unmount()
        app.unmount()
        root.remove()
      })
    })
  })

  describe('live region (spec)', () => {
    const liveRegion = (channel: 'polite' | 'assertive') =>
      document.body.querySelector<HTMLElement>(`[data-testid="toast__live-${channel}"]`)

    it('both live regions are in the DOM, empty, before the first toast arrives', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      await nextTick()
      const polite = liveRegion('polite')
      const assertive = liveRegion('assertive')
      expect(polite!.getAttribute('role')).toBe('status')
      expect(polite!.getAttribute('aria-live')).toBe('polite')
      expect(assertive!.getAttribute('role')).toBe('alert')
      expect(assertive!.getAttribute('aria-live')).toBe('assertive')
      expect(polite!.textContent?.trim()).toBe('')
      expect(assertive!.textContent?.trim()).toBe('')
    })

    it('a danger toast interrupts: it is announced in the assertive region only', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      toast.error('Deploy failed', { description: 'The build step exited with code 1' })
      await vi.waitFor(() => {
        expect(liveRegion('assertive')!.textContent).toBe(
          'Deploy failed. The build step exited with code 1'
        )
      })
      expect(liveRegion('polite')!.textContent?.trim()).toBe('')
    })

    it('does not double the stop when the title already ends a sentence', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      toast.success('Teams updated.', { description: 'Access changes on their next request.' })
      await vi.waitFor(() => {
        expect(liveRegion('polite')!.textContent).toBe(
          'Teams updated. Access changes on their next request.'
        )
      })
    })

    it.each(['success', 'info', 'warning', 'loading'] as const)(
      'a %s toast waits its turn: it is announced in the polite region only',
      async (fn) => {
        await mountToaster({ position: 'bottom-end', duration: 0 })
        ;(toast as unknown as Record<string, (m: string) => string>)[fn](`${fn} message`)
        await vi.waitFor(() => {
          expect(liveRegion('polite')!.textContent).toBe(`${fn} message`)
        })
        expect(liveRegion('assertive')!.textContent?.trim()).toBe('')
      }
    )

    it('a loading toast that settles as an error is announced again, assertively', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      const id = toast.loading('Deploying')
      await vi.waitFor(() => expect(liveRegion('polite')!.textContent).toBe('Deploying'))
      useToastStore().update(id, {
        severity: 'danger',
        loading: false,
        message: 'Deployment failed'
      })
      await vi.waitFor(() => expect(liveRegion('assertive')!.textContent).toBe('Deployment failed'))
    })

    it('progress steps are not announced again', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      const id = toast.progress('Uploading', 10)
      await vi.waitFor(() => expect(liveRegion('polite')!.textContent).toBe('Uploading'))
      liveRegion('polite')!.textContent = ''
      toast.progress('Uploading', 60, { id })
      await nextTick()
      await nextTick()
      expect(liveRegion('polite')!.textContent).toBe('')
    })

    it('the visible stack is not a live region, so a toast is never announced twice', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      const before = await regionFor('bottom-end')
      toast.error('Deploy failed')
      const region = await regionFor('bottom-end')
      expect(region).toBe(before)
      expect(region!.hasAttribute('aria-live')).toBe(false)
      expect(within(region!).getAllByText('Deploy failed')).toHaveLength(1)
      expect(
        region!.querySelector('[aria-live], [role="status"], [role="alert"], [role="log"]')
      ).toBeNull()
    })

    it('renders every corner region empty before any toast', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      await nextTick()
      for (const position of [
        'top-start',
        'top-center',
        'top-end',
        'bottom-start',
        'bottom-center',
        'bottom-end'
      ]) {
        const region = await regionFor(position)
        expect(region).not.toBeNull()
        expect(region!.textContent?.trim()).toBe('')
      }
    })

    it('names a region that holds toasts after the focus hotkey', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      const empty = await regionFor('bottom-end')
      expect(empty!.hasAttribute('role')).toBe(false)
      toast('Saved')
      const region = await regionFor('bottom-end')
      expect(region!.getAttribute('role')).toBe('region')
      expect(region!.getAttribute('aria-label')).toBe('Notifications (Alt+T)')
      await expectNoA11yViolations(region!)
    })

    it('ToastItem outside a Toaster is an alert for danger only, a status otherwise', () => {
      const { getAllByTestId } = render({
        components: { ToastItem },
        template: `<div><ToastItem severity="success">Saved</ToastItem><ToastItem severity="warning">Careful</ToastItem><ToastItem severity="danger">Failed</ToastItem></div>`
      })
      const [success, warning, danger] = getAllByTestId('toast-item')
      expect(success!.getAttribute('role')).toBe('status')
      expect(warning!.getAttribute('role')).toBe('status')
      expect(danger!.getAttribute('role')).toBe('alert')
    })
  })

  describe('keyboard map (spec)', () => {
    it('a toast never takes focus from the current control', async () => {
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><Toaster :duration="0" /></div>`
      })
      await nextTick()
      await nextTick()
      const work = view.getByTestId('work')
      work.focus()
      toast('Saved', { action: { label: 'Undo', onClick: () => {} } })
      await regionFor('bottom-end')
      expect(document.activeElement).toBe(work)
    })

    it('Tab reaches the toast action, and Enter activates it', async () => {
      const onClick = vi.fn()
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><Toaster :duration="0" /></div>`
      })
      await nextTick()
      await nextTick()
      toast('Saved', { action: { label: 'Undo', onClick } })
      const region = await regionFor('bottom-end')
      view.getByTestId('work').focus()
      await keyboardUser.keyboard('{Tab}')
      const action = within(region!).getByText('Undo').closest('button')
      expect(document.activeElement).toBe(action)
      await keyboardUser.keyboard('{Enter}')
      expect(onClick).toHaveBeenCalledTimes(1)
    })
  })

  describe('severity (audit: type renamed to severity, error to danger)', () => {
    it('toast.error raises a danger toast with no retired data-type', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      toast.error('Deploy failed')
      const region = await regionFor('bottom-end')
      const item = within(region!).getByTestId('toast-item')
      expect(item.getAttribute('data-severity')).toBe('danger')
      expect(item.hasAttribute('data-type')).toBe(false)
      expect(useToastStore().toasts[0]!.severity).toBe('danger')
      expect('type' in useToastStore().toasts[0]!).toBe(false)
    })

    it.each(['success', 'info', 'warning', 'danger'] as const)(
      'colours the %s icon with its -mark token, never the -foreground meant for the fill',
      (severity) => {
        const { container } = render(ToastItem, { props: { severity } })
        const icon = container.querySelector<HTMLElement>(`i[data-severity="${severity}"]`)!
        expect(icon.className).toContain(`data-[severity=${severity}]:text-(--${severity}-mark)`)
        expect(icon.className).not.toContain('-foreground')
      }
    )

    it('marks every corner region with data-slot="toast"', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      toast('Saved')
      const region = await regionFor('bottom-end')
      expect(region!.getAttribute('data-slot')).toBe('toast')
      const regions = document.querySelectorAll('[data-toast-region]')
      expect(regions.length).toBeGreaterThan(0)
      for (const each of regions) expect(each.getAttribute('data-slot')).toBe('toast')
    })

    it('a store entry added without a severity is neutral', () => {
      useToastStore().add({ id: 'plain', message: 'Plain', duration: 0 })
      expect(useToastStore().toasts.find((t) => t.id === 'plain')!.severity).toBe('neutral')
    })
  })

  describe('timing adjustable (audit: WCAG 2.2.1)', () => {
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

    it('a toast with an action outlives the default duration', async () => {
      await mountToaster({ position: 'bottom-end', duration: 4000 })
      toast('Saved', { action: { label: 'Undo', onClick: () => {} } })
      toast('Plain')
      const [withAction, plain] = useToastStore().toasts
      expect(withAction!.duration).toBeGreaterThanOrEqual(10000)
      expect(plain!.duration).toBe(4000)
    })

    it('auto-dismiss pauses while focus is inside the region and resumes when it leaves', async () => {
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><Toaster :duration="300" /></div>`
      })
      await nextTick()
      await nextTick()
      await keyboardUser.hover(view.getByTestId('work'))
      toast('Saved', { duration: 300, action: { label: 'Undo', onClick: () => {} } })
      const region = await regionFor('bottom-end')
      within(region!).getByText('Undo').closest('button')!.focus()
      await wait(600)
      expect(useToastStore().toasts).toHaveLength(1)
      view.getByTestId('work').focus()
      await vi.waitFor(() => expect(useToastStore().toasts).toHaveLength(0), {
        timeout: 3000,
        interval: 50
      })
    })

    it('auto-dismiss pauses while the window is blurred and resumes when it is back (R2-A-7)', async () => {
      await mountToaster({ position: 'bottom-end', duration: 300 })
      toast('Saved', { duration: 300 })
      await regionFor('bottom-end')
      window.dispatchEvent(new Event('blur'))
      await wait(600)
      expect(useToastStore().toasts).toHaveLength(1)
      window.dispatchEvent(new Event('focus'))
      await vi.waitFor(() => expect(useToastStore().toasts).toHaveLength(0), {
        timeout: 3000,
        interval: 50
      })
    })

    it('a Toaster mounted in a hidden tab starts paused (A7-R3-2)', async () => {
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => 'hidden'
      })
      try {
        await mountToaster({ position: 'bottom-end', duration: 300 })
        toast('Signed in', { duration: 300 })
        await regionFor('bottom-end')
        await wait(600)
        expect(useToastStore().toasts).toHaveLength(1)
      } finally {
        Reflect.deleteProperty(document, 'visibilityState')
      }
      window.dispatchEvent(new Event('focus'))
      await vi.waitFor(() => expect(useToastStore().toasts).toHaveLength(0), {
        timeout: 3000,
        interval: 50
      })
    })

    it('Tab on a toast without controls returns focus to where Alt+T came from (A7-R3-3)', async () => {
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><Toaster :duration="0" /></div>`
      })
      await nextTick()
      await nextTick()
      toast('Saved')
      const region = await regionFor('bottom-end')
      view.getByTestId('work').focus()
      await keyboardUser.keyboard('{Alt>}t{/Alt}')
      expect(document.activeElement).toBe(region!.querySelector('[data-front]'))
      await keyboardUser.keyboard('{Tab}')
      expect(document.activeElement).toBe(view.getByTestId('work'))
    })

    it('a toast closed from its focused close control does not hold later toasts (A7-R3-1)', async () => {
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><Toaster :duration="300" closable /></div>`
      })
      await nextTick()
      await nextTick()
      toast('Saved', { duration: 0 })
      const region = await regionFor('bottom-end')
      view.getByTestId('work').focus()
      await keyboardUser.keyboard('{Alt>}t{/Alt}')
      expect(document.activeElement).toBe(within(region!).getByRole('button'))
      await keyboardUser.keyboard('{Enter}')
      await vi.waitFor(() => expect(useToastStore().toasts).toHaveLength(0))
      await vi.waitFor(() => expect(document.activeElement).toBe(view.getByTestId('work')))
      toast('Deployed', { duration: 300 })
      await vi.waitFor(() => expect(useToastStore().toasts).toHaveLength(0), {
        timeout: 3000,
        interval: 50
      })
    })

    it('a Toaster that unmounts while hovered or focused does not hold the next one (A9-X02-7)', async () => {
      for (const hold of ['mouseenter', 'focusin']) {
        const first = await mountToaster({ position: 'bottom-end', duration: 0 })
        toast('Saved', { action: { label: 'Open', onClick: () => {} } })
        const region = await regionFor('bottom-end')
        region!.dispatchEvent(new Event(hold))
        first.unmount()
        toast.dismiss()
        const second = await mountToaster({ position: 'bottom-end', duration: 300 })
        toast('Deployed', { duration: 300 })
        await vi.waitFor(() => expect(useToastStore().toasts).toHaveLength(0), {
          timeout: 3000,
          interval: 50
        })
        second.unmount()
      }
    })

    it('a toast raised again under its id while it leaves stays on screen (A9-X02-6)', async () => {
      await mountToaster({ position: 'bottom-end' })
      toast('Deploying storefront', { id: 'deploy', duration: 0 })
      const region = await regionFor('bottom-end')
      toast.dismiss('deploy')
      await wait(100)
      expect(region!.querySelector('[data-toast-id="deploy"]')).toHaveAttribute('data-removing')
      toast.error('Deploy failed', { id: 'deploy', duration: 0 })
      await wait(600)
      expect(within(region!).getByText('Deploy failed')).toBeInTheDocument()
      expect(region!.querySelector('[data-toast-id="deploy"]')).not.toHaveAttribute('data-removing')
      toast.dismiss('deploy')
      await vi.waitFor(() => expect(within(region!).queryByText('Deploy failed')).toBeNull())
    })

    it('an onClose that dismisses or raises toasts acts on the stack without the closed one (A9-C12-12)', () => {
      const messages = () => useToastStore().toasts.map((entry) => entry.message)
      toast.dismiss()

      const all = vi.fn(() => toast.dismiss())
      toast('One', { id: 'one', duration: 0, onClose: all })
      toast.dismiss('one')
      expect(all).toHaveBeenCalledTimes(1)

      const own = vi.fn(() => toast.dismiss('own'))
      toast('Own', { id: 'own', duration: 0, onClose: own })
      toast.dismiss()
      expect(own).toHaveBeenCalledTimes(1)

      toast('Old', { duration: 0, onClose: () => toast('Next', { id: 'next', duration: 0 }) })
      toast.dismiss()
      expect(messages()).toEqual(['Next'])

      toast('Middle', { id: 'middle', duration: 0, onClose: () => toast.dismiss('next') })
      toast('Last', { id: 'last', duration: 0 })
      toast.dismiss('middle')
      expect(messages()).toEqual(['Last'])
      toast.dismiss()
    })

    it('a promise toast waits for the outcome, then takes the duration it was given (A9-C12-6)', async () => {
      const action = { label: 'Open', onClick: () => {} }
      const outcomeOf = async (options: Parameters<typeof toast.promise>[2], fails = false) => {
        let finish = () => {}
        const work = new Promise<void>((resolve, reject) => {
          finish = () => (fails ? reject(new Error('Offline')) : resolve())
        })
        const id = toast.promise(
          work,
          { loading: 'Deploying…', success: 'Deployed', error: 'Deploy failed' },
          options
        )
        await wait(80)
        const pending = useToastStore().toasts.find((entry) => entry.id === id)
        expect(pending).toMatchObject({ loading: true, duration: 0 })
        finish()
        await wait(0)
        return useToastStore().toasts.find((entry) => entry.id === id)
      }
      await mountToaster({ position: 'bottom-end', duration: 4000 })
      expect(await outcomeOf({ duration: 30 })).toMatchObject({ message: 'Deployed', duration: 30 })
      expect(await outcomeOf({ duration: 0 })).toMatchObject({ duration: 0 })
      expect(await outcomeOf({ action })).toMatchObject({ duration: 10000 })
      expect(await outcomeOf(undefined)).toMatchObject({ duration: 4000 })
      expect(await outcomeOf({ duration: 8000 }, true)).toMatchObject({
        message: 'Deploy failed',
        duration: 8000
      })
    })

    it('drops a focus hold whose control was removed without a focusout (A7-R3-1)', () => {
      const store = { pause: vi.fn(), resume: vi.fn() } as unknown as ToastStore
      const holds = useToastHolds(store)
      holds.onFocusin('bottom-end')
      ;(document.activeElement as HTMLElement | null)?.blur()
      holds.releaseStale([])
      expect(store.resume).toHaveBeenCalledTimes(1)
      holds.releaseStale([])
      expect(store.resume).toHaveBeenCalledTimes(1)
    })

    it('releasing a hold nobody took leaves running timers alone (A7-R3-1)', async () => {
      await mountToaster({ position: 'bottom-end', duration: 300 })
      toast('Saved', { duration: 300 })
      await regionFor('bottom-end')
      const tick = setInterval(() => useToastStore().resume(), 50)
      await vi
        .waitFor(() => expect(useToastStore().toasts).toHaveLength(0), {
          timeout: 3000,
          interval: 50
        })
        .finally(() => clearInterval(tick))
    })

    it('Alt+T moves focus to the front toast action', async () => {
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><Toaster :duration="0" /></div>`
      })
      await nextTick()
      await nextTick()
      toast('Saved', { action: { label: 'Undo', onClick: () => {} } })
      const region = await regionFor('bottom-end')
      view.getByTestId('work').focus()
      await keyboardUser.keyboard('{Alt>}t{/Alt}')
      expect(document.activeElement).toBe(within(region!).getByText('Undo').closest('button'))
    })
  })

  describe('focus in the stack', () => {
    const mountWithWork = async () => {
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><Toaster :duration="0" /></div>`
      })
      await nextTick()
      await nextTick()
      const work = view.getByTestId('work')
      await keyboardUser.hover(work)
      work.focus()
      return work
    }
    const raise = (name: string, onClick = () => {}) =>
      toast(name, { id: name, action: { label: `Undo ${name}`, onClick } })
    const buttonOf = (region: HTMLElement, name: string) =>
      within(region).getByText(`Undo ${name}`).closest('button')!
    const cardOf = (region: HTMLElement, name: string) =>
      region.querySelector<HTMLElement>(`[data-toast-id="${name}"]`)!

    it('lays the stack out while a control in it has focus, and closes it after (A9-C12-1)', async () => {
      const work = await mountWithWork()
      raise('one')
      raise('two')
      const region = (await regionFor('bottom-end'))!
      expect(region.dataset['state']).toBe('closed')
      await keyboardUser.keyboard('{Alt>}t{/Alt}')
      await vi.waitFor(() => expect(region.dataset['state']).toBe('open'))
      await keyboardUser.keyboard('{Tab}')
      expect(document.activeElement).toBe(buttonOf(region, 'one'))
      expect(cardOf(region, 'one').style.overflow).toBe('visible')
      work.focus()
      await vi.waitFor(() => expect(region.dataset['state']).toBe('closed'))
    })

    it('keeps a queued toast out of the tab order, but never the one that has focus (A9-C12-1)', async () => {
      const work = await mountWithWork()
      for (const name of ['one', 'two', 'three', 'four']) raise(name)
      const region = (await regionFor('bottom-end'))!
      expect(cardOf(region, 'one').inert).toBe(true)
      expect(tabbableIn(region)).not.toContain(buttonOf(region, 'one'))
      buttonOf(region, 'two').focus()
      raise('five')
      await regionFor('bottom-end')
      expect(cardOf(region, 'two').inert).toBe(false)
      expect(cardOf(region, 'two').style.opacity).toBe('1')
      expect(document.activeElement).toBe(buttonOf(region, 'two'))
      work.focus()
      await vi.waitFor(() => expect(cardOf(region, 'two').inert).toBe(true))
    })

    it('moves on when an action dismisses its own toast (A9-C12-4)', async () => {
      const work = await mountWithWork()
      raise('one', () => toast.dismiss('one'))
      raise('two', () => toast.dismiss('two'))
      const region = (await regionFor('bottom-end'))!
      await keyboardUser.keyboard('{Alt>}t{/Alt}{Enter}')
      await vi.waitFor(() => expect(document.activeElement).toBe(buttonOf(region, 'one')))
      await keyboardUser.keyboard('{Enter}')
      await vi.waitFor(() => expect(document.activeElement).toBe(work))
    })

    it('leaves focus where the action put it (A9-C12-4)', async () => {
      const work = await mountWithWork()
      raise('one')
      raise('two', () => {
        toast.dismiss('two')
        work.focus()
      })
      const region = (await regionFor('bottom-end'))!
      buttonOf(region, 'two').focus()
      await keyboardUser.keyboard('{Enter}')
      await regionFor('bottom-end')
      expect(document.activeElement).toBe(work)
    })

    it('keeps focus on the toast whose action is gone after an update in place (A9-C12-4)', async () => {
      await mountWithWork()
      raise('one')
      const region = (await regionFor('bottom-end'))!
      buttonOf(region, 'one').focus()
      toast.success('Uploaded', { id: 'one' })
      await vi.waitFor(() => expect(document.activeElement).toBe(cardOf(region, 'one')))
    })
  })

  describe('Escape dismisses the focused toast', () => {
    it('closes the toast that holds focus and returns focus to where Alt+T came from', async () => {
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><Toaster :duration="0" /></div>`
      })
      await nextTick()
      await nextTick()
      toast('Saved', { action: { label: 'Undo', onClick: () => {} } })
      await regionFor('bottom-end')
      view.getByTestId('work').focus()
      await keyboardUser.keyboard('{Alt>}t{/Alt}')
      await keyboardUser.keyboard('{Escape}')
      await vi.waitFor(() => expect(useToastStore().toasts).toHaveLength(0))
      expect(document.activeElement).toBe(view.getByTestId('work'))
    })
    it('moves focus to the next toast, then back where Alt+T came from', async () => {
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><Toaster :duration="0" /></div>`
      })
      await nextTick()
      await nextTick()
      toast('Deployed', { action: { label: 'Open', onClick: () => {} } })
      toast('Saved', { action: { label: 'Undo', onClick: () => {} } })
      const region = await regionFor('bottom-end')
      view.getByTestId('work').focus()
      await keyboardUser.keyboard('{Alt>}t{/Alt}')
      expect(document.activeElement).toBe(within(region!).getByText('Undo').closest('button'))
      await keyboardUser.keyboard('{Escape}')
      await vi.waitFor(() => expect(useToastStore().toasts).toHaveLength(1))
      await vi.waitFor(() =>
        expect(document.activeElement).toBe(within(region!).getByText('Open').closest('button'))
      )
      await keyboardUser.keyboard('{Escape}')
      await vi.waitFor(() => expect(useToastStore().toasts).toHaveLength(0))
      await vi.waitFor(() => expect(document.activeElement).toBe(view.getByTestId('work')))
    })

    it('Alt+T from inside the toasts returns focus to where it came from', async () => {
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><Toaster :duration="0" /></div>`
      })
      await nextTick()
      await nextTick()
      toast('Saved', { action: { label: 'Undo', onClick: () => {} } })
      await regionFor('bottom-end')
      view.getByTestId('work').focus()
      await keyboardUser.keyboard('{Alt>}t{/Alt}')
      await keyboardUser.keyboard('{Alt>}t{/Alt}')
      expect(document.activeElement).toBe(view.getByTestId('work'))
      expect(useToastStore().toasts).toHaveLength(1)
    })
    it('Tab past the last toast returns focus to where the hotkey came from (R2-A-7)', async () => {
      const view = render({
        components: { Toaster },
        template: `<div><button type="button" data-testid="work">Work</button><button type="button">Next</button><Toaster :duration="0" /></div>`
      })
      await nextTick()
      await nextTick()
      toast('Saved', { action: { label: 'Undo', onClick: () => {} } })
      const region = await regionFor('bottom-end')
      view.getByTestId('work').focus()
      await keyboardUser.keyboard('{Alt>}t{/Alt}')
      const controls = tabbableIn(region!)
      controls.at(-1)!.focus()
      await keyboardUser.keyboard('{Tab}')
      expect(document.activeElement).toBe(view.getByTestId('work'))
    })
  })

  describe('reduced motion (audit: no inline transition)', () => {
    it('neither the region nor a toast sets an inline transition', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      toast('Saved')
      const region = await regionFor('bottom-end')
      expect(region!.style.transition).toBe('')
      const card = region!.querySelector<HTMLElement>('[data-front]')!
      expect(card.style.transition).toBe('')
    })
  })

  describe('toast.progress', () => {
    it('raises a persistent toast with a progressbar named by the message and its percentage', async () => {
      await mountToaster({ position: 'bottom-end', duration: 4000 })

      const id = toast.progress('Uploading site-assets.zip', 25, { description: '12 of 48 MB' })
      const region = await regionFor('bottom-end')

      const bar = within(region!).getByRole('progressbar', { name: 'Uploading site-assets.zip' })
      expect(bar).toHaveAttribute('aria-valuenow', '25')
      expect(within(region!).getByTestId('toast__progress').textContent).toContain('25%')
      expect(within(region!).getByText('12 of 48 MB')).toBeTruthy()
      expect(useToastStore().toasts.find((entry) => entry.id === id)?.duration).toBe(0)
    })

    it('updates the same toast in place when called again with its id', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })

      const id = toast.progress('Uploading', 10)
      let region = await regionFor('bottom-end')
      const card = within(region!).getByRole('progressbar').closest('[data-front]')

      toast.progress('Uploading', 70, { id })
      region = await regionFor('bottom-end')

      expect(within(region!).getAllByRole('progressbar')).toHaveLength(1)
      expect(within(region!).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '70')
      expect(within(region!).getByRole('progressbar').closest('[data-front]')).toBe(card)
      expect(useToastStore().toasts.filter((entry) => entry.id === id)).toHaveLength(1)
    })

    it('clamps the value to 0..100', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })

      toast.progress('Uploading', 140)
      const region = await regionFor('bottom-end')

      expect(within(region!).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
      expect(within(region!).getByTestId('toast__progress').textContent).toContain('100%')
    })

    it('runs the action with the click event and drops the bar once a typed toast replaces it', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })
      const onClick = vi.fn()

      const id = toast.progress('Uploading', 40, { action: { label: 'Cancel', onClick } })
      let region = await regionFor('bottom-end')
      within(region!).getByRole('button', { name: 'Cancel' }).click()
      expect(onClick).toHaveBeenCalledWith(expect.any(MouseEvent))

      toast.success('Uploaded', { id, duration: 0 })
      region = await regionFor('bottom-end')
      expect(within(region!).queryByRole('progressbar')).toBeNull()
      expect(within(region!).getByText('Uploaded')).toBeTruthy()
    })

    it('renders no progress row on a toast without progress', async () => {
      await mountToaster({ position: 'bottom-end', duration: 0 })

      toast('Saved')
      const region = await regionFor('bottom-end')

      expect(within(region!).queryByTestId('toast__progress')).toBeNull()
    })

    it('starts the Progress example upload from its button with no a11y violations', async () => {
      const { getByRole } = render(ProgressExample)
      await nextTick()
      await nextTick()

      getByRole('button', { name: 'Upload file' }).click()
      const region = await regionFor('bottom-end')

      expect(
        within(region!).getByRole('progressbar', { name: 'Uploading site-assets.zip' })
      ).toBeTruthy()
      expect(within(region!).getByRole('button', { name: 'Cancel' })).toBeTruthy()
      await expectNoA11yViolations(region!)
      within(region!).getByRole('button', { name: 'Cancel' }).click()
      await nextTick()
      expect(useToastStore().toasts).toHaveLength(0)
    })
  })
})
