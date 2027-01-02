import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import AccountPaymentMethodCard from '../../../../blocks/account/account-payment-method-card/account-payment-method-card.vue'
import { sampleCard } from '../../../../blocks/account/account-payment-method-card/sample'
import Disabled from '../../../../blocks/account/account-payment-method-card/variants/disabled.vue'
import Editing from '../../../../blocks/account/account-payment-method-card/variants/editing.vue'
import { installLeaveGuard, type LeaveGuardHook } from '../../../composables/use-leave-guard'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountPaymentMethodCard, { ...options, props: { card: sampleCard, ...options.props } })

const uninstalls: (() => void)[] = []
afterEach(() => {
  cleanup()
  uninstalls.splice(0).forEach((uninstall) => uninstall())
})

const leaveVia = () => {
  const hooks: LeaveGuardHook[] = []
  uninstalls.push(installLeaveGuard({ beforeEach: (hook: LeaveGuardHook) => hooks.push(hook) }))
  return () => hooks[0]!({ path: '/billing' }, { path: '/account' })
}

describe('account/account-payment-method-card', () => {
  it('renders the card it is given instead of the sample', () => {
    const view = render(AccountPaymentMethodCard, {
      props: { card: { brand: 'mastercard', last4: '4242' } }
    })
    expect(view.getByText('Ending in 4242')).toBeTruthy()
    expect(view.container.textContent).not.toContain('8888')
  })

  it('says no card is on file, never a sample, and adds one with the same form', async () => {
    const view = render(AccountPaymentMethodCard)
    expect(view.getByText('No card on file')).toBeTruthy()
    expect(view.container.textContent).not.toContain('Ending in')
    await userEvent.click(view.getByRole('button', { name: 'Add card' }))
    await waitFor(() => expect(view.getByRole('form', { name: 'Add payment method' })).toBeTruthy())
    expect(view.getByRole('button', { name: 'Add card' })).toHaveAttribute('type', 'submit')
    expect(view.queryByRole('button', { name: 'Update' })).toBeNull()
  })

  it('rewords the card and its form through labels', async () => {
    const view = renderPage({
      props: { labels: { title: 'Forma de pagamento', change: 'Alterar', update: 'Atualizar' } }
    })
    expect(view.getByText('Forma de pagamento')).toBeTruthy()
    expect(view.getByText('Ending in 8888')).toBeTruthy()
    await userEvent.click(view.getByRole('button', { name: 'Alterar' }))
    await waitFor(() => expect(view.getByRole('button', { name: 'Atualizar' })).toBeTruthy())
  })

  it('opens the form on Change and closes it on Cancel', async () => {
    const view = renderPage()
    expect(view.getByText('Ending in 8888')).toBeTruthy()
    await userEvent.click(view.getByRole('button', { name: 'Change' }))
    await waitFor(() =>
      expect(view.getByRole('form', { name: 'Change payment method' })).toBeTruthy()
    )
    expect(view.emitted('update:editing')![0]).toEqual([true])
    await userEvent.click(view.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(view.getByText('Ending in 8888')).toBeTruthy())
  })

  it('validates every field on Update in the Editing variant, in the card order', async () => {
    const view = render(Editing)
    const labels = ['Card number', 'Expiration date', 'Security code', 'Name on card']
    const inputs = labels.map((label) => view.getByLabelText(new RegExp(`^${label}`)))
    for (let index = 1; index < inputs.length; index++)
      expect(
        inputs[index - 1]!.compareDocumentPosition(inputs[index]!) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    expect(view.getByText('Country or region')).toBeTruthy()
    for (const label of labels) {
      const input = view.getByLabelText(new RegExp(`^${label}`))
      expect(
        view.container.querySelector(`label[for="${input.id}"]`)?.hasAttribute('data-required')
      ).toBe(true)
      expect(input.getAttribute('aria-invalid')).not.toBe('true')
    }
    await userEvent.click(view.getByRole('button', { name: 'Update' }))
    await waitFor(() => expect(view.getAllByText('This field is required.')).toHaveLength(4))
    for (const label of labels)
      expect(view.getByLabelText(new RegExp(`^${label}`)).getAttribute('aria-invalid')).toBe('true')
    await waitFor(() => expect(document.activeElement).toBe(inputs[0]))
    expect(view.getByRole('form', { name: 'Change payment method' })).toBeTruthy()
  })

  it('emits the typed values from the primary', async () => {
    const view = renderPage({ props: { editing: true } })
    await userEvent.type(view.getByLabelText(/^Card number/), '4242 4242 4242 4242')
    await userEvent.type(view.getByLabelText(/^Expiration date/), '1230')
    await userEvent.type(view.getByLabelText(/^Security code/), '123')
    await userEvent.type(view.getByLabelText(/^Name on card/), 'Jane Doe')
    await userEvent.click(view.getByRole('button', { name: 'Update' }))
    const [event, values] = view.emitted('submit')![0] as [Event, Record<string, unknown>]
    expect(event).toBeInstanceOf(Event)
    expect(values).toEqual({
      number: '4242424242424242',
      expiry: '12/30',
      code: '123',
      holder: 'Jane Doe',
      country: ''
    })
  })

  it('shows the decline from the error prop and disables Change when disabled', () => {
    const view = render(AccountPaymentMethodCard, {
      props: { editing: true, error: 'The card was declined.' }
    })
    expect(view.getByText('The card was declined.')).toBeTruthy()
    view.unmount()
    const disabled = render(Disabled)
    const change = disabled.getByRole('button', { name: 'Change' })
    expect(change).toHaveAttribute('aria-disabled', 'true')
    expect(change).toHaveAccessibleDescription(/once the current request finishes/)
  })

  it('drops the decline once the form closes, until the next failure', async () => {
    const view = renderPage({
      props: { editing: true, error: 'The card was declined.' }
    })
    expect(view.getByText('The card was declined.')).toBeTruthy()
    await userEvent.click(view.getByRole('button', { name: 'Cancel' }))
    await userEvent.click(await view.findByRole('button', { name: 'Change' }))
    await waitFor(() => expect(view.getByLabelText(/^Card number/)).toBeTruthy())
    expect(view.queryByText('The card was declined.')).toBeNull()
    await view.rerender({ error: '' })
    await view.rerender({ error: 'The card was declined.' })
    expect(view.getByText('The card was declined.')).toBeTruthy()
  })

  it('opens on the card number, cancels on Escape and returns focus to Change', async () => {
    const view = renderPage()
    await userEvent.click(view.getByRole('button', { name: 'Change' }))
    await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/^Card number/)))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(view.getByText('Ending in 8888')).toBeTruthy())
    expect(view.queryByRole('form', { name: 'Change payment method' })).toBeNull()
    await waitFor(() =>
      expect(document.activeElement).toBe(view.getByRole('button', { name: 'Change' }))
    )
  })

  it('gives each card its own ids, so two cards on a page focus their own fields', async () => {
    const first = renderPage()
    const second = renderPage()
    await userEvent.click(second.getAllByRole('button', { name: 'Change' })[1])
    const numbers = second.getAllByLabelText(/^Card number/)
    expect(numbers).toHaveLength(1)
    await waitFor(() => expect(document.activeElement).toBe(numbers[0]))
    const ids = [...document.querySelectorAll('[id]')].map((node) => node.id)
    expect(new Set(ids).size).toBe(ids.length)
    first.unmount()
  })

  it('models the typed values and reports dirty while the form differs from blank', async () => {
    const view = renderPage()
    expect(view.emitted('update:dirty')).toBeUndefined()
    await userEvent.click(view.getByRole('button', { name: 'Change' }))
    await userEvent.type(view.getByLabelText(/^Name on card/), 'Jane')
    await waitFor(() => expect(view.emitted('update:dirty')?.at(-1)).toEqual([true]))
    const values = view.emitted<[Record<string, unknown>]>('update:modelValue')!.at(-1)![0]
    expect(values.holder).toBe('Jane')
    await userEvent.click(view.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(view.emitted('update:dirty')?.at(-1)).toEqual([false]))
  })

  it('fills the form from the model it is given', () => {
    const view = renderPage({
      props: {
        editing: true,
        modelValue: { holder: 'Ada', country: 'Brazil', number: '', expiry: '', code: '' }
      }
    })
    expect((view.getByLabelText(/^Name on card/) as HTMLInputElement).value).toBe('Ada')
  })

  it('asks before a route change leaves a changed form, and not a clean one', async () => {
    const leave = leaveVia()
    const view = renderPage()
    await userEvent.click(view.getByRole('button', { name: 'Change' }))
    await expect(leave()).resolves.toBe(true)
    await userEvent.type(view.getByLabelText(/^Name on card/), 'Jane')
    const pending = leave()
    await waitFor(() => expect(document.querySelector('[role="alertdialog"]')).not.toBeNull())
    const keep = [...document.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === 'Keep editing'
    )!
    await fireEvent.click(keep)
    await expect(pending).resolves.toBe(false)
    expect(view.getByRole('form', { name: 'Change payment method' })).toBeTruthy()
  })
})
