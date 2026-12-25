import '../../../test/reflow.css'

import { render, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { commands, server } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import Centered from '../../../../examples/save-bar/centered.vue'
import Default from '../../../../examples/save-bar/default.vue'
import Docked from '../../../../examples/save-bar/docked.vue'
import Fade from '../../../../examples/save-bar/fade.vue'
import Plain from '../../../../examples/save-bar/plain.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import SaveBar from './save-bar.vue'

describe('SaveBar', () => {
  it('renders a footer with the default testid and the floating variant', () => {
    const { getByTestId } = within(render(SaveBar).container as HTMLElement)

    const root = getByTestId('save-bar')
    expect(root.tagName).toBe('FOOTER')
    expect(root.getAttribute('data-variant')).toBe('floating')
  })

  it('keeps the docked content on the focused page column while the bar spans the region', () => {
    const view = render(
      defineComponent({
        components: { SaveBar },
        template: `<div style="width: 1600px"><SaveBar variant="docked" column="focused">Unsaved</SaveBar></div>`
      })
    )
    const message = view.getByTestId('save-bar__message')
    const row = message.parentElement!
    expect(row.getAttribute('data-column')).toBe('focused')
    const bar = view.getByTestId('save-bar').getBoundingClientRect()
    const content = row.getBoundingClientRect()
    expect(bar.width).toBe(1600)
    expect(content.width).toBeLessThan(1600)
    expect(content.left).toBeGreaterThan(bar.left)
  })

  it.each(['plain', 'fade', 'docked'] as const)(
    'narrows the %s content to the single-column form with column=form-single',
    (variant) => {
      const view = render(
        defineComponent({
          components: { SaveBar },
          template: `<div style="width: 1600px"><SaveBar variant="${variant}">Unsaved</SaveBar><SaveBar variant="${variant}" column="form-single" data-testid="single">Unsaved</SaveBar></div>`
        })
      )
      const form = view.getByTestId('save-bar__message').parentElement!
      const single = view.getByTestId('single__message').parentElement!
      expect(single.getAttribute('data-column')).toBe('form-single')
      expect(single.getBoundingClientRect().width).toBeLessThan(form.getBoundingClientRect().width)
      const singleCenter = single.getBoundingClientRect().left + single.offsetWidth / 2
      expect(Math.round(singleCenter)).toBe(800)
    }
  )

  it('keeps plain on the form column when column is full', () => {
    const view = render(
      defineComponent({
        components: { SaveBar },
        template: `<div style="width: 1600px"><SaveBar variant="plain">Unsaved</SaveBar><SaveBar variant="plain" column="form" data-testid="form">Unsaved</SaveBar></div>`
      })
    )
    const full = view.getByTestId('save-bar__message').parentElement!
    const form = view.getByTestId('form__message').parentElement!
    expect(full.getBoundingClientRect().width).toBe(form.getBoundingClientRect().width)
    expect(full.getBoundingClientRect().width).toBeLessThan(1600)
  })

  it('honours a consumer data-testid', () => {
    const { getByTestId } = within(
      render(SaveBar, {
        attrs: { 'data-testid': 'profile-save' },
        slots: { default: 'You have unsaved changes.' }
      }).container as HTMLElement
    )

    expect(getByTestId('profile-save__message').textContent?.trim()).toBe(
      'You have unsaved changes.'
    )
  })

  it.each(['floating', 'docked', 'plain', 'fade', 'centered'] as const)(
    'renders the leading slot in place of the icon and sentence (variant=%s)',
    (variant) => {
      const { getByTestId } = within(
        render(SaveBar, {
          props: { variant: variant },
          slots: {
            leading: '<span data-testid="status">Saving…</span>',
            default: 'You have unsaved changes.'
          }
        }).container as HTMLElement
      )

      const message = getByTestId('save-bar__message')
      expect(message.contains(getByTestId('status'))).toBe(true)
      expect(message.textContent).not.toContain('You have unsaved changes.')
      expect(message.querySelector('.az-circle-info')).toBeNull()
    }
  )

  it.each(['floating', 'docked', 'plain', 'fade', 'centered'] as const)(
    'mirrors variant=%s and renders the actions',
    (variant) => {
      const { getByTestId, getByRole } = within(
        render(SaveBar, {
          props: { variant: variant },
          slots: { actions: '<button type="button">Save</button>' }
        }).container as HTMLElement
      )

      expect(getByTestId('save-bar').getAttribute('data-variant')).toBe(variant)
      expect(getByTestId('save-bar__actions').contains(getByRole('button'))).toBe(true)
    }
  )

  it('renders the status message only when the default slot is given', () => {
    const bare = within(render(SaveBar).container as HTMLElement)
    expect(bare.queryByTestId('save-bar__message')).toBeNull()

    const withMessage = within(
      render(SaveBar, { slots: { default: 'You have unsaved changes.' } }).container as HTMLElement
    )
    expect(withMessage.getByTestId('save-bar__message').textContent?.trim()).toBe(
      'You have unsaved changes.'
    )
  })

  describe('status announcement (A7-R3-11)', () => {
    const spoken = () => document.querySelector('[data-azion-announcer]')?.textContent ?? ''

    afterEach(() => {
      document.querySelector('[data-azion-announcer]')?.remove()
    })

    it.each(['floating', 'docked', 'centered'] as const)(
      'speaks the status sentence through the shared live region when it appears (%s)',
      async (variant) => {
        const { getByTestId } = render(SaveBar, {
          props: { variant: variant },
          slots: {
            default: 'You have unsaved changes',
            actions: '<button type="button">Save</button>'
          }
        })
        expect(getByTestId('save-bar__message').hasAttribute('role')).toBe(false)
        expect(document.querySelector('[data-azion-announcer]')).not.toBeNull()
        await vi.waitFor(() => expect(spoken()).toBe('You have unsaved changes'))
      }
    )

    it.each(['plain', 'fade'] as const)(
      'an always-shown bar speaks only when its sentence changes (%s)',
      async (variant) => {
        const message = ref('All changes saved')
        render({
          setup: () => () => h(SaveBar, { variant }, { default: () => message.value })
        })
        await new Promise((resolve) => setTimeout(resolve, 150))
        expect(spoken()).toBe('')
        message.value = 'You have unsaved changes'
        await vi.waitFor(() => expect(spoken()).toBe('You have unsaved changes'))
      }
    )

    it('takes its last sentence out of the live region when it unmounts', async () => {
      const shown = ref(true)
      render({
        setup: () => () =>
          shown.value ? h(SaveBar, {}, { default: () => 'Saving changes…' }) : null
      })
      await vi.waitFor(() => expect(spoken()).toBe('Saving changes…'))
      shown.value = false
      await nextTick()
      expect(spoken()).toBe('')
    })
  })

  it('renders the examples', () => {
    expect(
      within(render(Default).container as HTMLElement).getByRole('button', { name: 'Save' })
    ).toBeTruthy()
    expect(
      within(render(Docked).container as HTMLElement)
        .getByTestId('save-bar')
        .getAttribute('data-variant')
    ).toBe('docked')
    expect(
      within(render(Plain).container as HTMLElement).getByRole('button', { name: 'Cancel' })
    ).toBeTruthy()
  })

  it.each([
    ['Default', Default, 'floating'],
    ['Docked', Docked, 'docked'],
    ['Plain', Plain, 'plain'],
    ['Fade', Fade, 'fade'],
    ['Centered', Centered, 'centered']
  ])('renders exactly the variant its name says in the %s example', (_, example, variant) => {
    const bars = within(render(example).container as HTMLElement).getAllByTestId('save-bar')

    expect(bars).toHaveLength(1)
    expect(bars[0]?.getAttribute('data-variant')).toBe(variant)
  })

  it('the Default and Docked examples clear the bar on Discard and bring it back (A7-R3-19)', async () => {
    for (const example of [Default, Docked]) {
      const view = within(render(example).container as HTMLElement)
      view.getByRole('button', { name: 'Discard' }).click()
      await nextTick()
      expect(view.queryByTestId('save-bar')).toBeNull()
      view.getByRole('button', { name: 'Change a setting' }).click()
      await nextTick()
      expect(view.getByTestId('save-bar')).toBeTruthy()
    }
  })

  it('has no accessibility violations as a floating bar', async () => {
    await expectNoA11yViolations(render(Default).container)
  })

  it('has no accessibility violations as a plain form footer', async () => {
    await expectNoA11yViolations(render(Plain).container)
  })

  it('has no accessibility violations as a wizard step footer', async () => {
    await expectNoA11yViolations(render(Fade).container)
  })

  it('puts Cancel and Create, in reading order, inside the centered card', () => {
    const view = within(render(Centered).container as HTMLElement)
    const card = view.getByTestId('save-bar__card')
    const buttons = within(card).getAllByRole('button')

    expect(view.getByTestId('save-bar').getAttribute('data-variant')).toBe('centered')
    expect(buttons.map((button) => button.textContent?.trim())).toEqual(['Cancel', 'Create'])
    expect(view.queryByTestId('save-bar__message')).toBeNull()
  })

  it.each([
    [390, true],
    [900, false]
  ])('docks the centered bar full width on a %ipx wide region: %s', (width, docked) => {
    const view = render({
      components: { Centered },
      template: `<div style="width: ${width}px"><Centered /></div>`
    })
    const card = view.getAllByTestId('save-bar__card').at(-1)!
    const row = getComputedStyle(card.parentElement!)
    const cardStyle = getComputedStyle(card)
    const rootWidth = view.getAllByTestId('save-bar').at(-1)!.getBoundingClientRect().width

    expect(row.pointerEvents === 'auto').toBe(docked)
    expect(row.borderTopWidth !== '0px').toBe(docked)
    expect(cardStyle.borderTopWidth === '0px').toBe(docked)
    expect(Math.round(card.getBoundingClientRect().width) === Math.round(rootWidth - 32)).toBe(
      docked
    )
  })

  it('renders the status sentence inside the centered card when given', () => {
    const view = within(
      render(SaveBar, {
        props: { variant: 'centered' },
        slots: {
          default: '3 permissions selected',
          actions: '<button type="button">Create</button>'
        }
      }).container as HTMLElement
    )

    expect(view.getByTestId('save-bar__card').contains(view.getByTestId('save-bar__message'))).toBe(
      true
    )
  })

  it('has no accessibility violations as a create page footer', async () => {
    await expectNoA11yViolations(render(Centered).container)
  })

  const boxOf = (width: number) => {
    const host = document.createElement('div')
    host.style.width = `${width}px`
    document.body.appendChild(host)
    return host
  }

  describe('save shortcut', () => {
    const press = (init: ConstructorParameters<typeof KeyboardEvent>[1]) => {
      const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
      document.body.dispatchEvent(event)
      return event
    }
    const apple = /mac/i.test(navigator.platform || navigator.userAgent)
    const saveKeys = apple ? { key: 's', metaKey: true } : { key: 's', ctrlKey: true }

    it('emits save on Command S or Control S and prevents the browser save', async () => {
      const onSave = vi.fn()
      const { unmount } = render(SaveBar, { props: { shortcut: 'meta+s' }, attrs: { onSave } })
      await nextTick()
      const event = press(saveKeys)
      expect(onSave).toHaveBeenCalledTimes(1)
      expect(onSave.mock.calls[0]![0]).toBe(event)
      expect(event.defaultPrevented).toBe(true)
      unmount()
      press(saveKeys)
      expect(onSave).toHaveBeenCalledTimes(1)
    })

    it('binds no key without a shortcut, even with a save listener', async () => {
      const onSave = vi.fn()
      render(SaveBar, { attrs: { onSave } })
      await nextTick()
      const event = press(saveKeys)
      expect(onSave).not.toHaveBeenCalled()
      expect(event.defaultPrevented).toBe(false)
    })

    it('fires while typing in a field, and not on a bare S', async () => {
      const onSave = vi.fn()
      const Host = defineComponent({
        components: { SaveBar },
        setup: () => ({ onSave }),
        template:
          '<div><input aria-label="Name" data-testid="field" /><SaveBar shortcut="meta+s" @save="onSave" /></div>'
      })
      const { getByTestId } = render(Host)
      await nextTick()
      const field = getByTestId('field')
      field.focus()
      field.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 's' })
      )
      expect(onSave).not.toHaveBeenCalled()
      field.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...saveKeys })
      )
      expect(onSave).toHaveBeenCalledTimes(1)
    })

    it('leaves the browser save alone when nothing listens to save', async () => {
      render(SaveBar)
      await nextTick()
      expect(press(saveKeys).defaultPrevented).toBe(false)
    })
  })

  it.skipIf(server.browser !== 'chromium')(
    'hides the Save shortcut chip in the default example on a touch screen',
    async () => {
      const shown = render(Default)
      expect(
        within(shown.getByRole('button', { name: /Save/ }))
          .getByTestId('kbd')
          .checkVisibility()
      ).toBe(true)
      shown.unmount()
      await commands.emulateTouch(true)
      try {
        const touch = render(Default)
        expect(matchMedia('(pointer: coarse)').matches).toBe(true)
        expect(
          within(touch.getByRole('button', { name: /Save/ }))
            .getByTestId('kbd')
            .checkVisibility()
        ).toBe(false)
      } finally {
        await commands.emulateTouch(false)
      }
    }
  )

  describe('in a narrow box', () => {
    const mountIn = (width: number) =>
      render(SaveBar, {
        props: { variant: 'plain' },
        slots: {
          default: 'You have unsaved changes',
          actions: '<button type="button">Discard</button><button type="button">Save</button>'
        },
        container: boxOf(width)
      })

    it('stacks full-width actions under the message', () => {
      const view = mountIn(320)
      const actions = view.getByTestId('save-bar__actions')
      const save = view.getByRole('button', { name: 'Save' })

      expect(getComputedStyle(actions).flexDirection).toBe('column')
      expect(Math.round(save.getBoundingClientRect().width)).toBe(
        Math.round(actions.getBoundingClientRect().width)
      )
    })

    it.each(['plain', 'floating', 'docked'] as const)(
      'stacks %s actions in focus order, Save below Discard',
      (variant) => {
        const view = render(SaveBar, {
          props: { variant },
          slots: {
            default: 'You have unsaved changes',
            actions: '<button type="button">Discard</button><button type="button">Save</button>'
          },
          container: boxOf(320)
        })
        const discard = view.getByRole('button', { name: 'Discard' })
        const save = view.getByRole('button', { name: 'Save' })

        expect(
          discard.compareDocumentPosition(save) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy()
        expect(save.getBoundingClientRect().top).toBeGreaterThan(
          discard.getBoundingClientRect().top
        )
      }
    )

    it('keeps the actions in a row in a wide box', () => {
      const view = mountIn(1024)

      expect(getComputedStyle(view.getByTestId('save-bar__actions')).flexDirection).toBe('row')
    })
  })

  describe('fade in a narrow box', () => {
    it('keeps Back and the action on one row, without a border', () => {
      const view = render(Fade, { container: boxOf(320) })
      const back = view.getByRole('button', { name: 'Back' })
      const next = view.getByRole('button', { name: 'Continue' })
      const root = view.getByTestId('save-bar')

      expect(getComputedStyle(view.getByTestId('save-bar__actions')).flexDirection).toBe('row')
      expect(Math.round(back.getBoundingClientRect().top)).toBe(
        Math.round(next.getBoundingClientRect().top)
      )
      expect(back.getBoundingClientRect().left).toBeLessThan(next.getBoundingClientRect().left)
      expect(getComputedStyle(root).borderTopWidth).toBe('0px')
      expect(getComputedStyle(root).backgroundImage).toContain('gradient')
    })
  })

  describe('floating inset', () => {
    const documentStyle = () => document.documentElement.style
    const inset = () => documentStyle().getPropertyValue('--save-bar-inset')
    const toastOffset = () => documentStyle().getPropertyValue('--save-bar-height')
    const appOffset = () => documentStyle().getPropertyValue('--toast-offset-bottom')

    it('publishes its height on the document root while mounted and clears it on unmount', async () => {
      const view = render(SaveBar, { slots: { default: 'You have unsaved changes.' } })

      await vi.waitFor(() => expect(inset()).toMatch(/^[1-9]\d*px$/))
      expect(toastOffset()).toBe(inset())
      expect(appOffset()).toBe('')

      view.unmount()
      expect(inset()).toBe('')
      expect(toastOffset()).toBe('')
    })

    it.each(['docked', 'plain', 'fade', 'centered'] as const)(
      'lifts the toasts above variant=%s but reserves no inset',
      async (variant) => {
        const view = render(SaveBar, {
          props: { variant: variant },
          slots: { default: 'You have unsaved changes.' }
        })

        await vi.waitFor(() => expect(toastOffset()).toMatch(/^[1-9]\d*px$/))
        expect(inset()).toBe('')
        view.unmount()
        expect(toastOffset()).toBe('')
      }
    )

    it('clears the inset when the variant changes away from floating', async () => {
      const view = render(SaveBar, { slots: { default: 'You have unsaved changes.' } })
      await vi.waitFor(() => expect(inset()).not.toBe(''))

      await view.rerender({ variant: 'docked' })
      await nextTick()

      expect(inset()).toBe('')
      await vi.waitFor(() => expect(toastOffset()).toMatch(/^[1-9]\d*px$/))
      view.unmount()
    })

    it('reserves scroll room when it would cover the end of a scroll region', async () => {
      const shown = ref(true)
      const host = document.createElement('div')
      host.style.cssText = 'height: 200px; overflow-y: auto'
      document.body.appendChild(host)
      const view = render(
        {
          components: { SaveBar },
          setup: () => ({ shown }),
          template:
            '<div><div style="height: 600px">Form</div><SaveBar v-if="shown">You have unsaved changes.</SaveBar></div>'
        },
        { container: host }
      )
      const root = view.getByTestId('save-bar')

      await vi.waitFor(() => expect(root.style.height).toMatch(/^[1-9]\d*px$/))
      expect(root.style.height).toBe(inset())

      shown.value = false
      await nextTick()
      expect(inset()).toBe('')
      view.unmount()
      host.remove()
    })

    it('reserves scroll room under reduced motion too', async () => {
      document.documentElement.dataset.motion = 'reduce'
      const host = document.createElement('div')
      host.style.cssText = 'height: 200px; overflow-y: auto'
      document.body.appendChild(host)
      const view = render(
        {
          components: { SaveBar },
          template:
            '<div><div style="height: 600px">Form</div><SaveBar>You have unsaved changes.</SaveBar></div>'
        },
        { container: host }
      )
      const root = view.getByTestId('save-bar')

      await vi.waitFor(() => expect(root.style.height).toMatch(/^[1-9]\d*px$/))
      expect(root.offsetHeight).toBeGreaterThan(0)
      view.unmount()
      host.remove()
      delete document.documentElement.dataset.motion
    })

    it('reserves scroll room once the content grows past the bar after it mounted', async () => {
      const rows = ref(1)
      const host = document.createElement('div')
      host.style.cssText = 'height: 300px; overflow-y: auto'
      document.body.appendChild(host)
      const view = render(
        {
          components: { SaveBar },
          setup: () => ({ rows }),
          template:
            '<div><div v-for="row in rows" :key="row" style="height: 100px">Row {{ row }}</div><SaveBar>You have unsaved changes.</SaveBar></div>'
        },
        { container: host }
      )
      const root = view.getByTestId('save-bar')
      await vi.waitFor(() => expect(inset()).toMatch(/^[1-9]\d*px$/))
      expect(root.style.height).toBe('')

      rows.value = 8
      await vi.waitFor(() => expect(root.style.height).toBe(inset()))
      host.scrollTop = host.scrollHeight
      const lastRow = view.getByText('Row 8').getBoundingClientRect()
      const bar = root.firstElementChild!.getBoundingClientRect()
      expect(lastRow.bottom).toBeLessThanOrEqual(bar.top + 1)
      view.unmount()
      host.remove()
    })

    it('reserves scroll room when the page itself scrolls, with no scroll region around it', async () => {
      const view = render({
        components: { SaveBar },
        template:
          '<div><div style="height: 3000px">Form</div><SaveBar>You have unsaved changes.</SaveBar></div>'
      })
      const root = view.getByTestId('save-bar')

      await vi.waitFor(() => expect(root.style.height).toMatch(/^[1-9]\d*px$/))
      expect(root.style.height).toBe(inset())
      view.unmount()
    })
  })
})
