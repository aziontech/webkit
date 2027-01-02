import '../../../test/reflow.css'

import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'

import Danger from '../../../../examples/alert/danger.vue'
import Default from '../../../../examples/alert/default.vue'
import Success from '../../../../examples/alert/success.vue'
import Warning from '../../../../examples/alert/warning.vue'
import WithTitle from '../../../../examples/alert/with-title.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Dialog from '../../overlay/dialog/dialog.vue'
import DialogContent from '../../overlay/dialog/dialog-content.vue'
import DialogTitle from '../../overlay/dialog/dialog-title.vue'
import Alert from './alert.vue'

// @testing-library/vue mounts through @vue/test-utils, which stubs <Transition>
// by default. The stub skips the JS transition lifecycle, so the component's
// `@after-leave` (which emits `close`) never fires. Rendering the REAL transition
// lets the browser run the fade-out and fire `@after-leave` as it does in production.
const realTransition = { global: { stubs: { transition: false } } }

describe('Alert', () => {
  describe('flow content', () => {
    it('keeps a list inside the copy region once the server markup is parsed as HTML', async () => {
      // A p cannot hold a list: the HTML parser closes it at the ul, which then lands
      // beside the copy in the flex row and squeezes the text to zero width. Client
      // rendering never shows this (Vue builds the DOM node by node), so the assertion
      // goes through server-rendered markup parsed the way a browser parses a page.
      const app = createSSRApp({
        render: () =>
          h(Alert, { severity: 'info' }, () => [
            h('p', 'Take the following actions:'),
            h('ul', [h('li', 'Migrate the certificate.'), h('li', 'Update the device CAs.')])
          ])
      })
      const html = await renderToString(app)
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const content = doc.querySelector('[data-testid="alert__content"]')

      expect(content).not.toBeNull()
      expect(content?.querySelector('ul')).not.toBeNull()
      expect(content?.querySelectorAll('li')).toHaveLength(2)
    })
  })

  it('renders the root with the default testid, status role, and the label copy', () => {
    const { getByTestId } = render(Alert, {
      props: { severity: 'info', label: 'Deployment finished.' }
    })

    const root = getByTestId('alert')
    expect(root).toBeTruthy()
    expect(root.getAttribute('role')).toBe('status')
    expect(root.getAttribute('data-severity')).toBe('info')
    expect(getByTestId('alert__content').textContent).toContain('Deployment finished.')
  })

  it('lets a consumer data-testid win over the derived fallback', () => {
    const { getByTestId, queryByTestId } = render(Alert, {
      props: { label: 'Custom testid' },
      attrs: { 'data-testid': 'my-banner' }
    })

    expect(getByTestId('my-banner')).toBeTruthy()
    expect(queryByTestId('alert')).toBeNull()
  })

  it('renders the content region even when label is empty', () => {
    const { getByTestId } = render(Alert, { props: {} })

    expect(getByTestId('alert__content').textContent?.trim()).toBe('')
  })

  describe('size', () => {
    it('defaults to medium on the root and the content region', () => {
      const { getByTestId } = render(Alert, { props: { label: 'Default size' } })

      expect(getByTestId('alert').getAttribute('data-size')).toBe('medium')
      expect(getByTestId('alert__content').getAttribute('data-size')).toBe('medium')
    })

    it.each(['small', 'medium'] as const)('maps size=%s onto data-size', (size) => {
      const { getByTestId } = render(Alert, { props: { size, label: `Size ${size}` } })

      expect(getByTestId('alert').getAttribute('data-size')).toBe(size)
      expect(getByTestId('alert__content').getAttribute('data-size')).toBe(size)
    })
  })

  describe('trailing-control flag', () => {
    it('is absent when the banner carries no action or close control', () => {
      const { getByTestId } = render(Alert, { props: { label: 'Bare' } })

      expect(getByTestId('alert').hasAttribute('data-trailing')).toBe(false)
    })

    it.each([
      ['actionLabel', { label: 'x', actionLabel: 'Try again' }],
      ['closable', { label: 'x', closable: true }]
    ])('is set when %s is provided', (_name, props) => {
      const { getByTestId } = render(Alert, { props })

      expect(getByTestId('alert').hasAttribute('data-trailing')).toBe(true)
    })

    it('is set when the actions slot is filled', () => {
      const { getByTestId } = render(Alert, {
        props: { label: 'x' },
        slots: { actions: '<button type="button">Go</button>' }
      })

      expect(getByTestId('alert').hasAttribute('data-trailing')).toBe(true)
    })
  })

  it('renders severity="danger" with the alert role', () => {
    const { getByTestId } = render(Alert, {
      props: { severity: 'danger', label: 'Boom' }
    })

    const root = getByTestId('alert')
    expect(root.getAttribute('data-severity')).toBe('danger')
    expect(root.getAttribute('role')).toBe('alert')
  })

  it('uses the alert role for warning severity', () => {
    const { getByTestId } = render(Alert, {
      props: { severity: 'warning', label: 'Careful' }
    })

    const root = getByTestId('alert')
    expect(root.getAttribute('data-severity')).toBe('warning')
    expect(root.getAttribute('role')).toBe('alert')
  })

  it('lets a consumer role win over the computed role', () => {
    const { getByTestId } = render(Alert, {
      props: { severity: 'danger', label: 'Static' },
      attrs: { role: 'note' }
    })

    expect(getByTestId('alert').getAttribute('role')).toBe('note')
  })

  it('renders the leading icon on every severity, and applies an icon override', () => {
    const { getByTestId } = render(Alert, {
      props: { label: 'With icon', icon: 'az az-star' }
    })

    const glyph = getByTestId('alert').querySelector('i')
    expect(glyph).toBeTruthy()
    expect(glyph?.className).toContain('az-star')
    expect(glyph?.getAttribute('aria-hidden')).toBe('true')
  })

  describe('message content', () => {
    it('renders default-slot content in place of the label', () => {
      const { getByTestId } = render(Alert, {
        props: { label: 'Ignored label' },
        slots: { default: 'Slot copy' }
      })

      const content = getByTestId('alert__content')
      expect(content.textContent).toContain('Slot copy')
      expect(content.textContent).not.toContain('Ignored label')
    })

    it('keeps the leading icon when the default slot is used', () => {
      const { getByTestId } = render(Alert, {
        slots: { default: 'Slot copy' }
      })

      expect(getByTestId('alert').querySelector('i')).toBeTruthy()
    })

    it('renders inline anchors from the default slot as real, focusable links', async () => {
      const { getByTestId } = render(Alert, {
        props: { severity: 'warning' },
        slots: {
          default: 'Close to the limit. <a href="/billing">Upgrade the plan</a> to continue.'
        }
      })

      const content = getByTestId('alert__content')
      const anchor = content.querySelector('a')

      expect(anchor).toBeTruthy()
      expect(anchor?.getAttribute('href')).toBe('/billing')
      expect(anchor?.textContent).toContain('Upgrade the plan')

      // The anchor is reachable by keyboard — it is a real link, not inert markup.
      anchor?.focus()
      expect(document.activeElement).toBe(anchor)
    })

    // The visual side of the inline-link contract (`.text-link` colour + underline,
    // applied via the content region's descendant-anchor rules) is NOT asserted here:
    // this env loads no theme CSS and runs no Tailwind, so a computed-style check
    // would only read the browser's default anchor styling and pass either way.
    // It is verified by the styled visual suite (visual/) per src/test/setup.ts.
  })

  describe('action button', () => {
    it('renders the action button when actionLabel is set and emits "action" with the click event on click', async () => {
      const { getByTestId, emitted } = render(Alert, {
        props: { label: 'Has action', actionLabel: 'Try again' }
      })

      const action = getByTestId('alert__action')
      expect(action.textContent).toContain('Try again')

      await fireEvent.click(action)

      expect(emitted('action')).toHaveLength(1)
      // Payload is the native MouseEvent forwarded from the button click.
      expect(emitted<unknown[]>('action')[0][0]).toBeInstanceOf(Event)
    })

    it('does not render the action button when actionLabel is empty', () => {
      const { queryByTestId } = render(Alert, {
        props: { label: 'No action' }
      })

      expect(queryByTestId('alert__action')).toBeNull()
    })

    it('replaces the built-in button with the actions slot', () => {
      const { getByText, queryByTestId } = render(Alert, {
        props: { label: 'Custom action', actionLabel: 'Ignored' },
        slots: { actions: '<button type="button">Do it</button>' }
      })

      expect(getByText('Do it')).toBeTruthy()
      expect(queryByTestId('alert__action')).toBeNull()
    })
  })

  describe('close / dismiss', () => {
    it('renders a close control when closable and emits "close" after the dismiss click', async () => {
      const { getByTestId, queryByTestId, emitted } = render(Alert, {
        props: { label: 'Dismiss me', closable: true },
        ...realTransition
      })

      const close = getByTestId('alert__close')
      expect(close).toBeTruthy()

      await fireEvent.click(close)

      // "close" is emitted after the leave transition completes (@after-leave).
      await waitFor(() => {
        expect(emitted('close')).toHaveLength(1)
      })
      expect((emitted('close')[0] as unknown[])[0]).toBeInstanceOf(MouseEvent)
      // Once dismissed and unmounted, the root is gone.
      await waitFor(() => {
        expect(queryByTestId('alert')).toBeNull()
      })
    })

    describe('focus after dismiss', () => {
      const host = (closable = true) => ({
        render: () =>
          h('div', [
            h('button', { type: 'button', 'data-testid': 'before' }, 'Before'),
            h(Alert, { label: 'Dismiss me', closable }),
            h('button', { type: 'button', 'data-testid': 'after' }, 'After')
          ])
      })

      it('moves focus to the next focusable element when the close button is clicked', async () => {
        const { getByTestId } = render(host(), realTransition)
        const close = getByTestId('alert__close')
        close.focus()
        close.click()
        await nextTick()
        expect(document.activeElement).toBe(getByTestId('after'))
      })

      it('moves focus to the next focusable element on Escape', async () => {
        const { getByTestId } = render(host(), realTransition)
        const root = getByTestId('alert')
        root.focus()
        await fireEvent.keyDown(root, { key: 'Escape' })
        await nextTick()
        expect(document.activeElement).toBe(getByTestId('after'))
      })

      it('falls back to the previous focusable element when nothing follows', async () => {
        const { getByTestId } = render(
          {
            render: () =>
              h('div', [
                h('button', { type: 'button', 'data-testid': 'before' }, 'Before'),
                h(Alert, { label: 'Dismiss me', closable: true })
              ])
          },
          realTransition
        )
        getByTestId('alert__close').focus()
        getByTestId('alert__close').click()
        await nextTick()
        expect(document.activeElement).toBe(getByTestId('before'))
      })

      it('leaves focus alone when it was outside the alert', async () => {
        const { getByTestId } = render(host(), realTransition)
        const before = getByTestId('before')
        before.focus()
        await fireEvent.keyDown(getByTestId('alert'), { key: 'Escape' })
        await nextTick()
        expect(document.activeElement).toBe(before)
      })
    })

    it('does not render a close control when not closable', () => {
      const { queryByTestId } = render(Alert, {
        props: { label: 'Persistent' }
      })

      expect(queryByTestId('alert__close')).toBeNull()
    })

    it('dismisses on Escape when closable, emitting "close"', async () => {
      const { getByTestId, emitted } = render(Alert, {
        props: { label: 'Escapable', closable: true },
        ...realTransition
      })

      const root = getByTestId('alert')
      await fireEvent.keyDown(root, { key: 'Escape' })

      await waitFor(() => {
        expect(emitted('close')).toHaveLength(1)
      })
      expect((emitted('close')[0] as unknown[])[0]).toBeInstanceOf(KeyboardEvent)
    })

    it('takes the Escape it handles, so the dialog around it needs a second one (A9-C12-5)', async () => {
      const open = ref(true)
      const view = render(
        {
          render: () =>
            h(
              Dialog,
              { open: open.value, 'onUpdate:open': (next: boolean) => (open.value = next) },
              {
                default: () =>
                  h(DialogContent, null, {
                    default: () => [
                      h(DialogTitle, null, { default: () => 'Edit domain' }),
                      h(Alert, { label: 'Check the name', closable: true })
                    ]
                  })
              }
            )
        },
        realTransition
      )
      const alert = await waitFor(() => view.getByTestId('alert'))
      alert.focus()
      await fireEvent.keyDown(alert, { key: 'Escape' })
      await waitFor(() => expect(view.queryByTestId('alert')).toBeNull())
      expect(open.value).toBe(true)
      await fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
      await waitFor(() => expect(open.value).toBe(false))
    })

    it('leaves an Escape its own action already handled alone (A9-C12-5)', async () => {
      const { getByTestId, getByText } = render(Alert, {
        props: { label: 'Check the name', closable: true },
        slots: {
          actions: () =>
            h('button', { onKeydown: (event: KeyboardEvent) => event.preventDefault() }, 'Menu')
        },
        ...realTransition
      })
      await fireEvent.keyDown(getByText('Menu'), { key: 'Escape' })
      await new Promise((resolve) => setTimeout(resolve, 300))
      expect(getByTestId('alert')).toBeTruthy()
    })

    it('does not dismiss on Escape when not closable', async () => {
      const { getByTestId, emitted } = render(Alert, {
        props: { label: 'No escape' }
      })

      const root = getByTestId('alert')
      await fireEvent.keyDown(root, { key: 'Escape' })

      // Give any pending transition a chance; the component must stay mounted and silent.
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(emitted('close')).toBeUndefined()
      expect(getByTestId('alert')).toBeTruthy()
    })

    describe('life timer', () => {
      const LIFE_TIMERS = [
        'setTimeout',
        'clearTimeout',
        'Date',
        'requestAnimationFrame',
        'cancelAnimationFrame'
      ] as const

      beforeEach(() => {
        vi.useFakeTimers({ toFake: [...LIFE_TIMERS] })
      })

      afterEach(() => {
        vi.useRealTimers()
      })

      it('auto-dismisses once life expires', async () => {
        const { emitted } = render(Alert, {
          props: { label: 'Fleeting', life: 60 },
          ...realTransition
        })

        await vi.advanceTimersByTimeAsync(59)
        expect(emitted('close')).toBeUndefined()
        await vi.advanceTimersByTimeAsync(1000)
        expect(emitted('close')).toHaveLength(1)
        const [event] = emitted('close')[0] as Event[]
        expect(event).toBeInstanceOf(Event)
        expect(event?.type).toBe('timeout')
      })

      it('pauses the life timer while hovered and resumes it on leave', async () => {
        const { getByTestId, emitted } = render(Alert, {
          props: { label: 'Fleeting', life: 80 },
          ...realTransition
        })

        const root = getByTestId('alert')
        await fireEvent.pointerEnter(root)
        await vi.advanceTimersByTimeAsync(200)
        expect(emitted('close')).toBeUndefined()

        await fireEvent.pointerLeave(root)
        await vi.advanceTimersByTimeAsync(1000)
        expect(emitted('close')).toHaveLength(1)
      })

      it('pauses the life timer while focus is inside', async () => {
        const { getByTestId, emitted } = render(Alert, {
          props: { label: 'Fleeting', life: 80, actionLabel: 'Undo' },
          ...realTransition
        })

        getByTestId('alert__action').focus()
        await vi.advanceTimersByTimeAsync(200)
        expect(emitted('close')).toBeUndefined()

        getByTestId('alert__action').blur()
        await vi.advanceTimersByTimeAsync(1000)
        expect(emitted('close')).toHaveLength(1)
      })

      it('pauses the life timer while the window is blurred (A7-R3-7)', async () => {
        const { emitted } = render(Alert, {
          props: { label: 'Fleeting', life: 80 },
          ...realTransition
        })
        await nextTick()
        window.dispatchEvent(new Event('blur'))
        await vi.advanceTimersByTimeAsync(200)
        expect(emitted('close')).toBeUndefined()

        window.dispatchEvent(new Event('focus'))
        await vi.advanceTimersByTimeAsync(1000)
        expect(emitted('close')).toHaveLength(1)
      })
    })

    it('sets no inline transition on the root', () => {
      const { getByTestId } = render(Alert, { props: { label: 'Fade', closable: true } })
      expect(getByTestId('alert').style.transition).toBe('')
    })
  })

  describe('accessibility', () => {
    it('has no a11y violations for the default status message', async () => {
      const { container } = render(Alert, {
        props: {
          severity: 'info',
          label: 'Your workload finished deploying in 42 seconds.',
          actionLabel: 'Label',
          closable: true
        }
      })

      await expectNoA11yViolations(container)
    })

    it('has no a11y violations for the danger alert variant', async () => {
      const { container } = render(Alert, {
        props: { severity: 'danger', label: 'The last deploy failed before reaching the edge.' }
      })

      await expectNoA11yViolations(container)
    })

    it('has no a11y violations for copy carrying inline links', async () => {
      const { container } = render(Alert, {
        props: { severity: 'warning' },
        slots: {
          default:
            'This workload is close to its request limit. Review the <a href="/billing/usage">usage report</a> to avoid throttling.'
        }
      })

      await expectNoA11yViolations(container)
    })
  })

  it.each(['info', 'success', 'warning', 'danger'] as const)(
    'renders severity=%s with a data-severity attribute',
    (severity) => {
      const { getByTestId } = render(Alert, {
        props: { severity, label: `Severity ${severity}` }
      })

      expect(getByTestId('alert').getAttribute('data-severity')).toBe(severity)
    }
  )

  it('composes the Default story fixture', () => {
    const { getByTestId } = render(Default)

    expect(getByTestId('alert')).toBeTruthy()
    expect(getByTestId('alert__content').textContent).toContain(
      'Your workload finished deploying in 42 seconds.'
    )
  })

  it.each([
    ['Default', Default, 'info'],
    ['Success', Success, 'success'],
    ['Warning', Warning, 'warning'],
    ['Danger', Danger, 'danger']
  ])('renders exactly the severity its name says in the %s example', (_, example, severity) => {
    const alerts = render(example).getAllByTestId('alert')

    expect(alerts).toHaveLength(1)
    expect(alerts[0]?.getAttribute('data-severity')).toBe(severity)
    expect(alerts[0]?.querySelector('[data-slot="alert-actions"]')).not.toBeNull()
  })

  const boxOf = (width: number) => {
    const host = document.createElement('div')
    host.style.width = `${width}px`
    document.body.appendChild(host)
    return host
  }

  describe('in a narrow box', () => {
    const mountIn = (width: number) =>
      render(Alert, {
        props: {
          label: 'The certificate expires in 3 days.',
          actionLabel: 'Renew',
          closable: true
        },
        container: boxOf(width)
      })

    it('moves the action to its own line under the message', () => {
      const view = mountIn(320)
      const action = view.getByRole('button', { name: 'Renew' })
      const close = view.getByRole('button', { name: 'Close message' })

      expect(action.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        close.getBoundingClientRect().bottom
      )
    })

    it.each(['small', 'medium'] as const)(
      'centres the %s close button on the first line of a wrapped message (A9-V36-1)',
      (size) => {
        const view = render(Alert, {
          props: {
            label: 'The certificate expires in 3 days. Renew it before the domain stops serving.',
            closable: true,
            size
          },
          container: boxOf(320)
        })
        const content = view.getByTestId('alert__content')
        const text = document.createRange()
        text.selectNodeContents(content)
        const lines = text.getClientRects()
        const close = view.getByTestId('alert__close').getBoundingClientRect()

        expect(lines.length).toBeGreaterThan(1)
        expect(
          Math.abs((lines[0]!.top + lines[0]!.bottom - close.top - close.bottom) / 2)
        ).toBeLessThanOrEqual(1.5)
      }
    )

    it.each(['ltr', 'rtl'])('starts the wrapped action on the message edge in %s', (dir) => {
      const host = boxOf(320)
      host.dir = dir
      const view = render(Alert, {
        props: { label: 'The certificate expires in 3 days.', actionLabel: 'Renew' },
        container: host
      })
      const action = view.getByRole('button', { name: 'Renew' }).getBoundingClientRect()
      const message = view.getByTestId('alert__content').getBoundingClientRect()

      if (dir === 'ltr') {
        expect(Math.abs(action.left - message.left)).toBeLessThanOrEqual(1)
      } else {
        expect(Math.abs(action.right - message.right)).toBeLessThanOrEqual(1)
      }
    })

    it('keeps the action on the message line in a wide box', () => {
      const view = mountIn(900)
      const action = view.getByRole('button', { name: 'Renew' })
      const close = view.getByRole('button', { name: 'Close message' })

      expect(action.getBoundingClientRect().top).toBeLessThan(close.getBoundingClientRect().bottom)
    })

    it('renders no action wrapper without an action', () => {
      const view = render(Alert, { props: { label: 'Saved.' } })

      expect(view.container.querySelector('[data-slot="alert-actions"]')).toBeNull()
    })
  })

  describe('slot presence', () => {
    it('follows a v-if slot that appears and disappears after mount', async () => {
      const shown = ref(false)
      const { queryByTestId } = render({
        components: { Alert },
        setup: () => ({ shown }),
        template: `<Alert><template #default>Saved.</template><template v-if="shown" #actions><span data-testid="probe">Slotted</span></template></Alert>`
      })
      expect(queryByTestId('alert')?.hasAttribute('data-trailing')).toBe(false)

      shown.value = true
      await nextTick()
      expect(queryByTestId('alert')?.hasAttribute('data-trailing')).toBe(true)
      expect(queryByTestId('probe')).not.toBeNull()

      shown.value = false
      await nextTick()
      expect(queryByTestId('alert')?.hasAttribute('data-trailing')).toBe(false)
      expect(queryByTestId('probe')).toBeNull()
    })
  })

  describe('title', () => {
    it('renders no title and no data-titled by default', () => {
      const { getByTestId, queryByTestId } = render(Alert, { props: { label: 'Saved.' } })

      expect(getByTestId('alert')).not.toHaveAttribute('data-titled')
      expect(queryByTestId('alert__title')).toBeNull()
    })

    it('renders the title above the label copy and marks the root', () => {
      const { getByTestId } = render(Alert, {
        props: { title: 'Deploy failed', label: 'Check the logs.' }
      })

      const root = getByTestId('alert')
      const title = getByTestId('alert__title')
      const content = getByTestId('alert__content')
      expect(root).toHaveAttribute('data-titled')
      expect(title).toMatchTextContent('Deploy failed')
      expect(content).toMatchTextContent('Check the logs.')
      expect(title.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('renders the title over default-slot copy', () => {
      const { getByTestId } = render(Alert, {
        props: { title: 'Request limit at 90%' },
        slots: { default: 'Requests above the limit are throttled.' }
      })

      expect(getByTestId('alert__title')).toMatchTextContent('Request limit at 90%')
      expect(getByTestId('alert__content')).toMatchTextContent('throttled')
    })

    it('renders only the title when there is no copy', () => {
      const { getByTestId, queryByTestId } = render(Alert, { props: { title: 'Saved' } })

      expect(getByTestId('alert__title')).toMatchTextContent('Saved')
      expect(queryByTestId('alert__content')).toBeNull()
    })

    it('does not leak the title prop onto the root as a native tooltip', () => {
      const { getByTestId } = render(Alert, { props: { title: 'Saved', label: 'Done.' } })

      expect(getByTestId('alert')).not.toHaveAttribute('title')
    })

    it('reads the title inside the live region before the copy', () => {
      const { getByRole } = render(Alert, {
        props: { severity: 'danger', title: 'Deploy failed', label: 'Check the logs.' }
      })

      const region = getByRole('alert')
      const title = region.querySelector('[data-testid="alert__title"]')
      const content = region.querySelector('[data-testid="alert__content"]')
      expect(title).toMatchTextContent('Deploy failed')
      expect(content).toMatchTextContent('Check the logs.')
      expect(
        title!.compareDocumentPosition(content!) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    })

    it('renders the WithTitle example with no a11y violations', async () => {
      const { container, getAllByTestId } = render(WithTitle)

      expect(getAllByTestId('alert__title')).toHaveLength(1)
      await expectNoA11yViolations(container)
    })
  })
})
