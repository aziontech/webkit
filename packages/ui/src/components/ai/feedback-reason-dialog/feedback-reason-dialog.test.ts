import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, type PropType, ref } from 'vue'

import Default from '../../../../examples/feedback-reason-dialog/default.vue'
import { useShortcutList } from '../../../composables/use-shortcuts'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import FeedbackReasonDialog, {
  type FeedbackReasonDialogPayload,
  type FeedbackReasonDialogReason
} from './feedback-reason-dialog.vue'

afterEach(() => cleanup())

const dialog = () => document.body.querySelector<HTMLElement>('[role="dialog"]')

const Harness = defineComponent({
  props: {
    reasons: { type: Array as PropType<FeedbackReasonDialogReason[]>, default: () => [] },
    loading: Boolean
  },
  emits: ['sent'],
  setup(props, { emit }) {
    const open = ref(true)
    return () =>
      h(FeedbackReasonDialog, {
        open: open.value,
        'onUpdate:open': (value: boolean) => (open.value = value),
        reasons: props.reasons,
        loading: props.loading,
        onSubmit: (event: Event, payload: FeedbackReasonDialogPayload) =>
          emit('sent', event, payload)
      })
  }
})

describe('FeedbackReasonDialog', () => {
  it('opens from defaultOpen while v-model:open is unbound, and stays closed without it', async () => {
    const closed = render(FeedbackReasonDialog)
    await nextTick()
    expect(dialog()).toBeNull()
    closed.unmount()
    render(FeedbackReasonDialog, { props: { defaultOpen: true } })
    await waitFor(() => expect(dialog()).toHaveAccessibleName('What went wrong?'))
  })

  it('adds no box to the layout and takes the consumer class and data-testid', async () => {
    const view = render(FeedbackReasonDialog, {
      attrs: { class: 'mt-4', 'data-testid': 'turn-feedback' }
    })
    await nextTick()
    const root = view.getByTestId('turn-feedback')
    expect(root.classList.contains('contents')).toBe(true)
    expect(root.classList.contains('mt-4')).toBe(true)
  })

  it('offers the catalog reasons in a named group inside a named dialog', async () => {
    render(Harness)
    await waitFor(() => expect(dialog()).toHaveAccessibleName('What went wrong?'))
    expect(dialog()).toHaveAccessibleDescription('Your answer helps improve future responses.')
    const group = dialog()!.querySelector('fieldset')!
    expect(group).toHaveAccessibleName('Reason')
    const radios = [...group.querySelectorAll('input[type="radio"]')]
    expect(
      radios.map(
        (radio) =>
          radio.getAttribute('aria-label') ??
          (radio as HTMLInputElement).labels?.[0]?.textContent?.trim()
      )
    ).toEqual([
      'Inaccurate or made up',
      'Not helpful',
      'Did not follow my request',
      'Unsafe or harmful',
      'Other'
    ])
    await expectNoA11yViolations(dialog()!)
  })

  it('requires a reason: shows the error, focuses the first radio, sends nothing', async () => {
    const view = render(Harness)
    await waitFor(() => expect(dialog()).toBeTruthy())
    await fireEvent.click(view.getByRole('button', { name: 'Send feedback' }))
    await nextTick()
    expect(view.getByText('Choose a reason.')).toBeTruthy()
    const group = dialog()!.querySelector('fieldset')!
    expect(group).toHaveAccessibleDescription('Choose a reason.')
    await waitFor(() =>
      expect(document.activeElement).toBe(group.querySelector('input[type="radio"]'))
    )
    expect(view.emitted('sent')).toBeUndefined()
  })

  it('emits the chosen reason with trimmed details', async () => {
    const view = render(Harness, {
      props: {
        reasons: [
          { value: 'slow', label: 'Too slow' },
          { value: 'other', label: 'Other' }
        ]
      }
    })
    await waitFor(() => expect(dialog()).toBeTruthy())
    await fireEvent.click(view.getByLabelText('Too slow'))
    const details = view.getByLabelText('Details (optional)')
    await userEvent.fill(details, '  It took a minute.  ')
    await fireEvent.click(view.getByRole('button', { name: 'Send feedback' }))
    const [event, payload] = view.emitted('sent')![0] as [Event, FeedbackReasonDialogPayload]
    expect(event).toBeInstanceOf(SubmitEvent)
    expect(payload).toEqual({ reason: 'slow', details: 'It took a minute.' })
  })

  it('sends on Command Enter or Control Enter from the details field and shows the key on Send', async () => {
    const view = render(Harness, { props: { reasons: [{ value: 'slow', label: 'Too slow' }] } })
    await waitFor(() => expect(dialog()).toBeTruthy())
    const send = view.getByRole('button', { name: 'Send feedback' })
    expect(send.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    expect(send.querySelector('kbd')).toBeTruthy()
    await fireEvent.click(view.getByLabelText('Too slow'))
    const details = view.getByLabelText('Details (optional)')
    await userEvent.fill(details, 'Slow.')
    const apple = /mac/i.test(navigator.platform || navigator.userAgent)
    details.dispatchEvent(
      new KeyboardEvent('keydown', {
        bubbles: true,
        cancelable: true,
        key: 'Enter',
        ...(apple ? { metaKey: true } : { ctrlKey: true })
      })
    )
    await waitFor(() => expect(view.emitted('sent')).toHaveLength(1))
    const [, payload] = view.emitted('sent')![0] as [Event, FeedbackReasonDialogPayload]
    expect(payload).toEqual({ reason: 'slow', details: 'Slow.' })
  })

  it('locks the form while loading', async () => {
    const view = render(Harness, { props: { loading: true } })
    await waitFor(() => expect(dialog()).toBeTruthy())
    expect(view.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    for (const radio of dialog()!.querySelectorAll('input[type="radio"]'))
      expect(radio).toBeDisabled()
    expect(dialog()!.querySelector('textarea')).toBeDisabled()
  })

  it('reads its strings from the locale catalog', async () => {
    render(ConfigProvider, {
      props: { locale: 'pt-BR', catalogs: LOCALES },
      slots: { default: () => h(Harness) }
    })
    await waitFor(() => expect(dialog()).toHaveAccessibleName('O que deu errado?'))
  })

  it('files its shortcut under a translated Feedback heading in the shortcuts list', async () => {
    let groups: ReturnType<typeof useShortcutList>['groups'] | undefined
    const Probe = defineComponent({
      setup() {
        groups = useShortcutList().groups
        return () => h(Harness)
      }
    })
    render(ConfigProvider, {
      props: { locale: 'pt-BR', catalogs: LOCALES },
      slots: { default: () => h(Probe) }
    })
    await waitFor(() => expect(dialog()).toBeTruthy())
    await waitFor(() => expect(groups?.value.map((group) => group.group)).toEqual(['Avaliação']))
    expect(groups?.value[0]?.items[0]?.label).toBe('Enviar feedback')
  })

  it('opens from a thumbs-down in the example and closes after sending', async () => {
    const view = render(Default)
    await waitFor(() => expect(view.getByRole('button', { name: 'Feedback' })).not.toBeDisabled())
    await userEvent.click(view.getByRole('button', { name: 'Feedback' }))
    const bad = await waitFor(() => {
      const item = Array.from(
        document.body.querySelectorAll<HTMLElement>('[role^="menuitem"]')
      ).find((node) => node.textContent?.trim() === 'Bad response')
      expect(item).toBeTruthy()
      return item as HTMLElement
    })
    await userEvent.click(bad)
    await waitFor(() => expect(dialog()).toBeTruthy())
    await fireEvent.click(view.getByLabelText('Not helpful', { selector: 'input' }))
    await fireEvent.click(view.getByRole('button', { name: 'Send feedback' }))
    await waitFor(() => expect(dialog()).toBeNull(), { timeout: 2000 })
  })

  describe('test ids and focus', () => {
    it('lets a consumer data-testid win over the fallback', async () => {
      render(FeedbackReasonDialog, { props: { open: true }, attrs: { 'data-testid': 'reason' } })
      await waitFor(() =>
        expect(document.body.querySelector('[data-testid="reason__form"]')).not.toBeNull()
      )
      expect(document.body.querySelector('[data-testid="feedback-reason-dialog__form"]')).toBeNull()
    })

    it('closes on Escape and returns focus to the trigger', async () => {
      const Host = defineComponent({
        setup() {
          const open = ref(false)
          return () =>
            h('div', [
              h('button', { type: 'button', onClick: () => (open.value = true) }, 'Report'),
              h(FeedbackReasonDialog, {
                open: open.value,
                'onUpdate:open': (value: boolean) => (open.value = value)
              })
            ])
        }
      })
      const { getByRole } = render(Host)
      const trigger = getByRole('button', { name: 'Report' })
      trigger.focus()
      await userEvent.click(trigger)
      await waitFor(() => expect(dialog()).not.toBeNull())
      await waitFor(() => expect(dialog()!.contains(document.activeElement)).toBe(true))
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(dialog()).toBeNull())
      await waitFor(() => expect(document.activeElement).toBe(trigger))
    })
  })
})
