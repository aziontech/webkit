import { toast } from '@aziontech/ui/toast'
import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, ref } from 'vue'

import AccountBilling, {
  type BillingInvoice
} from '../../../../blocks/account/account-billing/account-billing.vue'
import {
  sampleInvoices,
  samplePaymentInformation,
  samplePaymentMethods,
  sampleSubscription,
  sampleUpdatedAt,
  sampleUsage
} from '../../../../blocks/account/account-billing/sample'
import NoMatch from '../../../../blocks/account/account-billing/variants/no-match.vue'
import PaymentMethods from '../../../../blocks/account/account-billing/variants/payment-methods.vue'
import ConfigProvider from '../../../components/layout/config-provider/config-provider.vue'
import { ptBR } from '../../../locales/pt-BR'
import { useToastRegion } from '../../toast-region'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountBilling, {
    ...options,
    props: {
      subscription: sampleSubscription,
      invoices: sampleInvoices,
      paymentMethods: samplePaymentMethods,
      paymentInformation: samplePaymentInformation,
      usage: sampleUsage,
      updatedAt: sampleUpdatedAt,
      ...options.props
    }
  })

useToastRegion()

afterEach(() => cleanup())

const dialog = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') as HTMLElement | null

const buttonByText = (text: string, root: Document | HTMLElement = document) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === text
  ) as HTMLButtonElement
describe('account/account-billing', () => {
  it('rewords the page, its tabs and its parts through labels', () => {
    const view = renderPage({
      props: {
        labels: {
          title: 'Cobrança',
          tabInvoices: 'Faturas',
          planName: (plan: string) => `Plano ${plan}`
        }
      }
    })
    expect(view.getByText('Cobrança')).toBeTruthy()
    expect(view.getByRole('tab', { name: 'Faturas' })).toBeTruthy()
    expect(view.getByText('Plano Pro')).toBeTruthy()
    expect(view.getByRole('tab', { name: 'Payment methods' })).toBeTruthy()
  })

  it('repeats a status other than Paid in the invoice cell for a phone', () => {
    const view = renderPage({ props: { tab: 'invoices' } })
    const summaries = [
      ...view.container.querySelectorAll<HTMLElement>('[data-slot="narrow-summary"]')
    ].map((summary) => summary.textContent?.trim())
    expect(summaries).toContain('Refunded')
    expect(summaries).not.toContain('Paid')
  })

  it('opens on Plan and keeps the invoices on their own tab', async () => {
    const view = renderPage()
    expect(view.getAllByRole('tab').map((tab) => tab.textContent?.trim())).toEqual([
      'Plan',
      'Invoices',
      'Payment methods'
    ])
    expect(view.queryByRole('table', { name: 'Invoices' })).toBeNull()
    await fireEvent.click(view.getByRole('tab', { name: 'Invoices' }))
    await waitFor(() => expect(view.getByRole('table', { name: 'Invoices' })).toBeTruthy())
    expect(view.container.textContent).toContain('INV-A12401')
    await fireEvent.click(view.getByRole('tab', { name: 'Payment methods' }))
    await waitFor(() => expect(view.getByRole('table', { name: 'Payment methods' })).toBeTruthy())
    expect(view.queryByRole('table', { name: 'Invoices' })).toBeNull()
    expect(view.container.textContent).toContain('billing@example.com')
  })

  it('emits change-plan, and opens the Update payment information drawer from Update', async () => {
    const view = renderPage()
    await fireEvent.click(buttonByText('Change plan'))
    expect(view.emitted<unknown[]>('change-plan')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    await fireEvent.click(view.getByRole('tab', { name: 'Payment methods' }))
    await waitFor(() => expect(buttonByText('Update')).toBeTruthy())
    await fireEvent.click(buttonByText('Update'))
    await waitFor(() => expect(dialog()?.textContent).toContain('Update payment information'))
    expect(dialog()!.getAttribute('data-slot')).toBe('drawer-content')
  })

  it('shows the plan, its usage strip and opens the usage page', async () => {
    const view = renderPage()
    const card = view.getByTestId('billing-plan-cards')
    expect(card.textContent).toContain('Pro plan')
    expect(view.getByTestId('billing-plan-cards__note').textContent).toContain(
      'Each invoice includes all usage'
    )
    const strip = view.getByTestId('billing-plan-cards__usage')
    expect(
      view.getAllByTestId('billing-plan-cards__metric').map((item) => item.textContent)
    ).toEqual([
      expect.stringContaining('Application requests'),
      expect.stringContaining('Object Storage'),
      expect.stringContaining('Function compute')
    ])
    await fireEvent.click(buttonByText('View usage', strip))
    expect(view.emitted<unknown[]>('view-usage')).toHaveLength(1)
  })

  it('hides the usage strip when the plan bills no counters', () => {
    const view = render(AccountBilling, {
      props: { subscription: sampleSubscription, usage: [] }
    })
    expect(view.getByTestId('billing-plan-cards')).toBeTruthy()
    expect(view.queryByTestId('billing-plan-cards__usage')).toBeNull()
  })

  it('offers no upgrade on the top tier', () => {
    const view = render(AccountBilling, {
      props: { subscription: { ...sampleSubscription, plan: 'Enterprise' } }
    })
    expect(view.queryByTestId('billing-plan-cards__upgrade')).toBeNull()
    expect(view.queryByRole('link', { name: /Contact sales/ })).toBeNull()
  })

  it('names each invoice download after its invoice', () => {
    const view = renderPage({ props: { tab: 'invoices' } })
    const link = view.getByRole('link', { name: 'Download invoice INV-A12401' })
    expect(link.getAttribute('href')).toBe('https://example.com/invoices/INV-A12401.pdf')
    expect(link.getAttribute('download')).toBe('INV-A12401.pdf')
  })

  it('offers Clear filters when no invoice matches, and clearing shows them again', async () => {
    const view = render(NoMatch)
    await waitFor(() => expect(view.container.textContent).toContain('No matching invoices'))
    expect(view.container.textContent).not.toContain('INV-A12401')
    await fireEvent.click(buttonByText('Clear filters', view.container as HTMLElement))
    await waitFor(() => expect(view.container.textContent).toContain('INV-A12401'))
  })

  it('sets another card as the default only when the app reports it', async () => {
    const view = render(AccountBilling, {
      props: { tab: 'payment-methods', paymentMethods: samplePaymentMethods }
    })
    await fireEvent.click(view.getByRole('button', { name: /Actions for Visa •••• 4431/ }))
    const option = await waitFor(() => view.getByRole('menuitem', { name: 'Set as default' }))
    await fireEvent.click(option)
    expect(view.emitted<unknown[]>('set-default')?.[0]?.[1]).toMatchObject({ id: 'pm-2' })
    const visaRow = () => view.getByText('Acme Inc.').closest('tr') as HTMLElement
    expect(visaRow().textContent).not.toContain('Default')
    expect(document.body.textContent).not.toContain('is now the default.')
    const updated = samplePaymentMethods.map((method) => ({
      ...method,
      default: method.id === 'pm-2'
    }))
    await view.rerender({ tab: 'payment-methods', pending: true })
    await view.rerender({ tab: 'payment-methods', pending: false, paymentMethods: updated })
    await waitFor(() =>
      expect(document.body.textContent).toContain('Visa •••• 4431 is now the default.')
    )
    expect(visaRow().textContent).toContain('Default')
  })

  it('removes a card only after confirmation, and toasts a failure with Try again', async () => {
    const view = render(AccountBilling, {
      props: { tab: 'payment-methods', paymentMethods: samplePaymentMethods }
    })
    expect(view.container.textContent).toContain('John Smith')
    await fireEvent.click(
      view.getByRole('button', { name: /Actions for American Express •••• 9008/ })
    )
    const option = await waitFor(() => view.getByRole('menuitem', { name: 'Remove' }))
    await fireEvent.click(option)
    const confirm = await waitFor(() => {
      expect(dialog()?.textContent).toContain('Remove payment method')
      return dialog() as HTMLElement
    })
    expect(view.container.textContent).toContain('John Smith')
    await fireEvent.click(buttonByText('Remove', confirm))
    expect(view.emitted<unknown[]>('remove')?.[0]?.[1]).toMatchObject({ id: 'pm-3' })
    expect(view.container.textContent).toContain('John Smith')
    await view.rerender({ tab: 'payment-methods', pending: true })
    await view.rerender({
      tab: 'payment-methods',
      pending: false,
      actionError: 'The card is on an open invoice.'
    })
    await waitFor(() =>
      expect(document.body.textContent).toContain('The card is on an open invoice.')
    )
    expect(document.body.textContent).not.toContain('removed.')
    await fireEvent.click(buttonByText('Try again'))
    expect(view.emitted<unknown[]>('remove')).toHaveLength(2)
  })

  it("shows amounts, statuses and cycles in the reader's language, and downloads only a given PDF", async () => {
    const invoice: BillingInvoice = {
      id: 'INV-C200',
      number: 2,
      plan: 'Pro',
      cycle: 'yearly',
      seats: 3,
      billedAt: new Date(Date.UTC(2026, 9, 1)),
      amount: 1234.5,
      brand: 'Visa',
      paymentMethod: 'Visa •••• 4242',
      status: 'overdue'
    }
    const view = render(
      defineComponent({
        render: () =>
          h(ConfigProvider, { locale: 'pt-BR', catalogs: { 'pt-BR': ptBR } }, () =>
            h(AccountBilling, {
              tab: 'invoices',
              invoices: [invoice],
              labels: { statusOverdue: 'Vencida', cycleYearly: 'Por ano' }
            })
          )
      })
    )
    await waitFor(() => expect(view.container.textContent).toContain('INV-C200'))
    const table = view.getByRole('table', { name: 'Invoices' })
    expect(table.textContent).toContain('1.234,50')
    expect(table.textContent).toContain('Vencida')
    expect(table.textContent).toContain('Por ano')
    expect(table.textContent).not.toContain('overdue')
    expect(view.queryByRole('link', { name: 'Download invoice INV-C200' })).toBeNull()
  })

  it('renders the invoices it is given, the empty card for none, and the error message', async () => {
    const view = render(AccountBilling, {
      props: {
        tab: 'invoices',
        invoices: [
          {
            id: 'INV-B100',
            number: 1,
            plan: 'Pro',
            cycle: 'yearly',
            seats: 3,
            billedAt: new Date(Date.UTC(2026, 9, 1)),
            amount: 240,
            brand: 'Visa',
            paymentMethod: 'Visa •••• 4242',
            status: 'overdue'
          }
        ]
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('INV-B100'))
    expect(view.container.textContent).not.toContain('INV-A12401')
    view.unmount()
    const empty = render(AccountBilling, { props: { tab: 'invoices', invoices: [] } })
    expect(empty.container.textContent).toContain('No invoices yet')
    empty.unmount()
    const failed = render(AccountBilling, { props: { error: 'The billing API answered 503.' } })
    expect(failed.container.textContent).toContain('The billing API answered 503.')
    expect(failed.queryByRole('table', { name: 'Invoices' })).toBeNull()
    await fireEvent.click(failed.getByRole('button', { name: 'Try again' }))
    expect(failed.emitted<unknown[]>('retry')).toHaveLength(1)
  })

  it('emits refresh instead of faking a reload', async () => {
    const view = renderPage({ props: { tab: 'invoices' } })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh billing data' }))
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted<unknown[]>('refresh')).toHaveLength(2)
    expect(view.container.textContent).toContain('INV-A12401')
  })

  it('drops the Updated time while loading and after an error, and keeps it with data', () => {
    const ready = renderPage()
    expect(ready.container.textContent).toContain('Updated ')
    ready.unmount()
    const loading = render(AccountBilling, { props: { loading: true } })
    expect(loading.container.textContent).not.toContain('Updated ')
    loading.unmount()
    const failed = render(AccountBilling, { props: { error: 'The billing API answered 503.' } })
    expect(failed.container.textContent).not.toContain('Updated ')
  })

  it('shows no sample plan with data, and Choose a plan without a subscription', async () => {
    const view = render(AccountBilling, { props: { invoices: [], subscription: null } })
    expect(view.getByTestId('billing-plan-cards__no-subscription')).toBeTruthy()
    expect(view.container.textContent).not.toContain('Updated ')
    await fireEvent.click(view.getByRole('button', { name: 'Choose a plan' }))
    expect(view.emitted<unknown[]>('change-plan')).toHaveLength(1)
    view.unmount()
    const partial = render(AccountBilling, { props: { invoices: [] } })
    expect(partial.getByTestId('billing-plan-cards__no-subscription')).toBeTruthy()
  })

  it('only emits set-default with data and leaves the toast to the page', async () => {
    const success = vi.spyOn(toast, 'success')
    const view = render(AccountBilling, {
      props: { tab: 'payment-methods', paymentMethods: samplePaymentMethods }
    })
    await fireEvent.click(
      view.getByRole('button', { name: /Actions for American Express •••• 9008/ })
    )
    await fireEvent.click(
      await waitFor(() => view.getByRole('menuitem', { name: 'Set as default' }))
    )
    await waitFor(() => expect(view.emitted<unknown[]>('set-default')).toHaveLength(1))
    expect(success).not.toHaveBeenCalled()
    success.mockRestore()
  })

  it('tells a permission error and a missing account from a failed load', async () => {
    const denied = render(AccountBilling, {
      props: { error: { status: 403, detail: 'Forbidden' } }
    })
    expect(denied.getByTestId('account-billing__blocked').dataset['type']).toBe('permission')
    expect(denied.container.textContent).toContain("You can't view billing")
    expect(denied.queryByRole('button', { name: 'Try again' })).toBeNull()
    denied.unmount()
    const missing = render(AccountBilling, { props: { error: { status: 404 } } })
    expect(missing.getByTestId('account-billing__blocked').dataset['type']).toBe('not-found')
    missing.unmount()
    const failed = render(AccountBilling, {
      props: { error: { status: 500, detail: 'The billing API answered 500.' } }
    })
    expect(failed.container.textContent).toContain('The billing API answered 500.')
    await fireEvent.click(failed.getByRole('button', { name: 'Try again' }))
    expect(failed.emitted<unknown[]>('retry')).toHaveLength(1)
  })
  const field = (id: string) => document.getElementById(id) as HTMLInputElement

  const submitIn = () =>
    (dialog() as HTMLElement).querySelector('button[type="submit"]') as HTMLButtonElement

  it('adds a payment method in a drawer over the tab, never on another page', async () => {
    const view = renderPage({ props: { tab: 'payment-methods' } })
    await fireEvent.click(view.getByRole('button', { name: 'Add payment method' }))
    const drawer = await waitFor(() => {
      expect(dialog()?.textContent).toContain('Make this the default card')
      return within(dialog() as HTMLElement)
    })
    await fireEvent.click(submitIn())
    await waitFor(() => expect(document.activeElement).toBe(drawer.getByLabelText(/^Card number/)))
    expect(view.emitted<unknown[]>('add-payment-method')).toBeUndefined()
    await userEvent.type(drawer.getByLabelText(/^Card number/), '4242 4242 4242 4242')
    await userEvent.type(drawer.getByLabelText(/^Expiration date/), '0829')
    await userEvent.type(drawer.getByLabelText(/^Security code/), '123')
    await userEvent.type(drawer.getByLabelText(/^Name on card/), 'Jane Doe')
    await fireEvent.click(submitIn())
    await waitFor(() => expect(view.emitted<unknown[]>('add-payment-method')).toHaveLength(1))
    expect(view.emitted<unknown[]>('add-payment-method')?.[0]?.[1]).toMatchObject({
      holder: 'Jane Doe',
      expiry: '08/29'
    })
    await waitFor(() => expect(dialog()).toBeNull())
    expect(view.queryByRole('button', { name: /Actions for Visa •••• 4242/ })).toBeNull()
  })

  it('updates the payment information in a drawer opened with the saved values', async () => {
    const view = renderPage({ props: { tab: 'payment-methods' } })
    await fireEvent.click(view.getByRole('button', { name: 'Update' }))
    const email = await waitFor(() => {
      const found = field('billing-information-email')
      expect(found?.value).not.toBe('')
      return found
    })
    await fireEvent.update(email, 'not-an-email')
    await fireEvent.click(submitIn())
    expect(view.emitted<unknown[]>('update-payment-information')).toBeUndefined()
    await fireEvent.update(email, 'finance@example.com')
    await fireEvent.click(submitIn())
    await waitFor(() =>
      expect(view.emitted<unknown[]>('update-payment-information')).toHaveLength(1)
    )
    await waitFor(() => expect(dialog()).toBeNull())
    expect(view.container.textContent).toContain('billing@example.com')
    await view.rerender({
      paymentInformation: { ...samplePaymentInformation, email: 'finance@example.com' }
    })
    await waitFor(() => expect(view.container.textContent).toContain('finance@example.com'))
  })

  it('keeps the drawer open on a failed save and closes it when saving ends cleanly', async () => {
    const saving = ref(false)
    const saveError = ref('')
    const saves: unknown[][] = []
    render(() =>
      h(AccountBilling, {
        tab: 'payment-methods',
        paymentMethods: samplePaymentMethods,
        paymentInformation: samplePaymentInformation,
        saving: saving.value,
        saveError: saveError.value,
        onUpdatePaymentInformation: (...args: unknown[]) => {
          saves.push(args)
          saveError.value = ''
          saving.value = true
        }
      })
    )
    await fireEvent.click(buttonByText('Update'))
    await waitFor(() => expect(field('billing-information-email')).toBeTruthy())
    await fireEvent.click(submitIn())
    await waitFor(() => expect(saves).toHaveLength(1))
    await waitFor(() =>
      expect(submitIn().disabled || submitIn().getAttribute('aria-busy')).toBeTruthy()
    )
    saveError.value = 'The billing API answered 500.'
    saving.value = false
    await waitFor(() => expect(dialog()?.textContent).toContain('The billing API answered 500.'))
    await fireEvent.click(submitIn())
    await waitFor(() => expect(saves).toHaveLength(2))
    saving.value = false
    await waitFor(() => expect(field('billing-information-email')).toBeNull())
  })

  it('shows a failed save only in the drawer that sent it, and not when it opens again', async () => {
    const view = render(AccountBilling, {
      props: {
        tab: 'payment-methods',
        paymentMethods: samplePaymentMethods,
        paymentInformation: samplePaymentInformation
      }
    })
    const failure = 'The billing API answered 500.'
    const openInformation = async () => {
      await fireEvent.click(buttonByText('Update'))
      await waitFor(() => expect(field('billing-information-email')).toBeTruthy())
    }
    const cancel = async () => {
      await fireEvent.click(buttonByText('Cancel', dialog() as HTMLElement))
      await waitFor(() => expect(dialog()).toBeNull())
    }
    await openInformation()
    await fireEvent.click(submitIn())
    await view.rerender({ saving: true })
    await view.rerender({ saving: false, saveError: failure })
    await waitFor(() => expect(dialog()?.textContent).toContain(failure))
    await cancel()
    await fireEvent.click(buttonByText('Add payment method'))
    await waitFor(() => expect(dialog()?.textContent).toContain('Card number'))
    expect(dialog()?.textContent).not.toContain(failure)
    await cancel()
    await openInformation()
    expect(dialog()?.textContent).not.toContain(failure)
    await fireEvent.click(submitIn())
    await waitFor(() => expect(dialog()?.textContent).toContain(failure))
  })

  it('shows the empty states and no sample data when the page passes nothing', async () => {
    const view = render(AccountBilling)
    expect(view.getByText('No plan yet')).toBeTruthy()
    expect(view.queryByTestId('billing-plan-cards__usage')).toBeNull()
    await fireEvent.click(view.getByRole('tab', { name: 'Invoices' }))
    await waitFor(() => expect(view.container.textContent).toContain('No invoices yet'))
    await fireEvent.click(view.getByRole('tab', { name: 'Payment methods' }))
    await waitFor(() => expect(view.getByRole('table', { name: 'Payment methods' })).toBeTruthy())
    expect(view.container.textContent).not.toContain('billing@example.com')
    expect(view.container.textContent).not.toContain('Acme Inc.')
  })

  it('answers Set as default on the preview page the way an app does', async () => {
    const view = render(PaymentMethods)
    await fireEvent.click(view.getByRole('button', { name: /Actions for Visa •••• 4431/ }))
    await fireEvent.click(
      await waitFor(() => view.getByRole('menuitem', { name: 'Set as default' }))
    )
    await waitFor(() =>
      expect(document.body.textContent).toContain('Visa •••• 4431 is now the default.')
    )
    expect(view.getByText('Acme Inc.').closest('tr')?.textContent).toContain('Default')
  })

  it('never reports a failed card action as done when a later request ends', async () => {
    const success = vi.spyOn(toast, 'success')
    const view = render(AccountBilling, {
      props: { tab: 'payment-methods', paymentMethods: samplePaymentMethods }
    })
    await userEvent.click(view.getByRole('button', { name: /Actions for Visa •••• 4431/ }))
    await userEvent.click(await view.findByRole('menuitem', { name: 'Set as default' }))
    await waitFor(() => expect(view.emitted('set-default')).toHaveLength(1))
    await view.rerender({ pending: true })
    await view.rerender({ pending: false, actionError: 'The billing API answered 500.' })
    await view.rerender({ pending: true, actionError: '' })
    await view.rerender({ pending: false })
    expect(success).not.toHaveBeenCalled()
    success.mockRestore()
  })
})
