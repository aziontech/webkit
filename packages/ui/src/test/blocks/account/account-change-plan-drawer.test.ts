import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import AccountChangePlanDrawer from '../../../../blocks/account/account-change-plan-drawer/account-change-plan-drawer.vue'
import {
  sampleAccountAddress,
  sampleCardLast4,
  sampleCharges,
  samplePlans,
  sampleUpgradeFeatures
} from '../../../../blocks/account/account-change-plan-drawer/sample'
import Checkout from '../../../../blocks/account/account-change-plan-drawer/variants/checkout.vue'
import NoCard from '../../../../blocks/account/account-change-plan-drawer/variants/no-card.vue'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountChangePlanDrawer, {
    ...options,
    props: {
      plans: samplePlans,
      upgradeFeatures: sampleUpgradeFeatures,
      charges: sampleCharges,
      accountAddress: sampleAccountAddress,
      cardLast4: sampleCardLast4,
      ...options.props
    }
  })

useToastRegion()

afterEach(() => cleanup())

const dialog = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') as HTMLElement | null

const labelOf = (button: HTMLElement) => {
  const copy = button.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim()
}
const buttonByText = (text: string, root: Document | HTMLElement = document) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => labelOf(button) === text
  ) as HTMLButtonElement
describe('account-change-plan-drawer', () => {
  it('rewords the drawers through labels', async () => {
    const view = renderPage({
      props: { labels: { changePlan: 'Alterar plano', currentPlan: 'Plano atual' } }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Alterar plano' }))
    const panel = await waitFor(() => {
      expect(dialog()).not.toBeNull()
      return dialog() as HTMLElement
    })
    expect(panel.textContent).toContain('Plano atual')
    expect(panel.textContent).toContain('Compare what each tier includes')
  })

  it('drops its own Change plan button when the page opens it through v-model:open', async () => {
    const view = renderPage({ props: { showTrigger: false } })
    expect(view.queryByRole('button', { name: 'Change plan' })).toBeNull()
    await view.rerender({ showTrigger: false, open: true })
    await waitFor(() => expect(dialog()).not.toBeNull())
  })

  it('lists each tier with PlanFeatureList', async () => {
    const view = renderPage()
    await fireEvent.click(view.getByRole('button', { name: 'Change plan' }))
    const panel = await waitFor(() => {
      expect(dialog()).not.toBeNull()
      return dialog() as HTMLElement
    })
    expect(panel.querySelectorAll('[data-testid="plan-feature-list"]').length).toBe(3)
    const grid = panel.querySelector('[data-slot="plan-grid"]')!
    expect(grid.classList.contains('flex-col')).toBe(true)
    expect(grid.className).not.toMatch(/grid-cols/)
  })

  it('heads every tier with its plan name and shows Current plan once, as a tag', async () => {
    const view = renderPage()
    await fireEvent.click(view.getByRole('button', { name: 'Change plan' }))
    const panel = await waitFor(() => {
      expect(dialog()).not.toBeNull()
      return dialog() as HTMLElement
    })
    const cards = Array.from(panel.querySelectorAll<HTMLElement>('[data-slot="plan-card"]'))
    expect(cards.map((card) => card.querySelector('h3')?.textContent?.trim())).toEqual([
      'Free',
      'Pro',
      'Enterprise'
    ])
    const free = cards[0]!
    expect(free.querySelector('[data-testid="tag"]')?.textContent).toContain('Current plan')
    expect(free.querySelectorAll('button')).toHaveLength(0)
    expect(cards[1]!.querySelector('[data-slot="plan-price"]')?.textContent).toContain('$20')
    expect(
      cards[1]!.querySelector('[data-slot="plan-price"] span')?.classList.contains('tabular-nums')
    ).toBe(true)
    expect(panel.querySelector('.text-overline-md')).toBeNull()
  })

  it('opens the checkout at the top of its body, not on the first form field', async () => {
    render(Checkout)
    await waitFor(() => expect(dialog()).not.toBeNull())
    await waitFor(() =>
      expect((document.activeElement as HTMLElement | null)?.hasAttribute('data-autofocus')).toBe(
        true
      )
    )
    expect(dialog()!.contains(document.activeElement)).toBe(true)
  })

  it('opens the checkout on what you pay, with What is included after the form', async () => {
    render(Checkout)
    const panel = await waitFor(() => {
      expect(dialog()?.textContent).toContain("What's included")
      return dialog() as HTMLElement
    })
    const text = panel.textContent ?? ''
    expect(text.indexOf('Total')).toBeGreaterThan(-1)
    expect(text.indexOf('Total')).toBeLessThan(text.indexOf("What's included"))
  })

  it('titles the Summary card like its sibling cards, as a level-two heading', async () => {
    render(Checkout)
    const panel = await waitFor(() => {
      expect(dialog()?.textContent).toContain('Summary')
      return dialog() as HTMLElement
    })
    const headings = Array.from(panel.querySelectorAll('h2')).map((h) => h.textContent?.trim())
    expect(headings).toEqual(expect.arrayContaining(['Summary', 'Payment method']))
  })

  it('renders the plans it is given and emits plan-select and upgrade', async () => {
    const view = render(AccountChangePlanDrawer, {
      props: {
        plans: [
          {
            id: 'team',
            name: 'Team',
            current: false,
            action: 'upgrade',
            actionLabel: 'Continue with Team',
            featuresTitle: 'Everything for a team',
            features: [{ label: 'Shared projects' }],
            card: {
              monthly: {
                value: '40',
                prefix: '$',
                suffix: '/ month',
                showPrefix: true,
                showSuffix: true,
                details: 'Billed monthly'
              },
              yearly: {
                value: '32',
                prefix: '$',
                suffix: '/ month',
                showPrefix: true,
                showSuffix: true,
                details: 'Billed annually'
              }
            }
          }
        ],
        accountAddress: sampleAccountAddress,
        cardLast4: '4242'
      }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Change plan' }))
    const panel = await waitFor(() => {
      expect(dialog()?.textContent).toContain('Continue with Team')
      return dialog() as HTMLElement
    })
    expect(panel.textContent).not.toContain('Enterprise')
    await fireEvent.click(buttonByText('Continue with Team', panel))
    expect(view.emitted<unknown[]>('plan-select')?.[0]?.[1]).toMatchObject({ id: 'team' })
    await waitFor(() => expect(document.body.textContent).toContain('Ending in 4242'))
    const upgrade = Array.from(document.querySelectorAll('button')).find(
      (button) => labelOf(button) === 'Upgrade'
    ) as HTMLButtonElement
    await fireEvent.click(upgrade)
    await waitFor(() => expect(view.emitted<unknown[]>('upgrade')).toHaveLength(1))
    expect(view.emitted<unknown[]>('upgrade')?.[0]?.[1]).toMatchObject({
      period: 'yearly',
      card: null,
      address: { city: 'San Francisco' }
    })
    expect(document.body.textContent).toContain('Upgrade to Team')
  })

  it('changes the card through PaymentCardForm, checking it before Update', async () => {
    const view = renderPage({
      props: { upgradeOpen: true, cardLast4: '4242' }
    })
    const panel = await waitFor(() => {
      expect(dialog()?.textContent).toContain('Ending in 4242')
      return dialog() as HTMLElement
    })
    await fireEvent.click(buttonByText('Change', panel))
    const number = await waitFor(() => {
      const input = view.getByLabelText(/^Card number/)
      expect(document.activeElement).toBe(input)
      return input as HTMLInputElement
    })
    expect(panel.querySelector('[data-slot="payment-card-form"]')).not.toBeNull()
    await fireEvent.click(buttonByText('Update', panel))
    await waitFor(() => expect(view.getAllByText('This field is required.')).toHaveLength(4))
    expect(document.activeElement).toBe(number)
    await userEvent.type(number, '5555555555554444')
    await userEvent.type(view.getByLabelText(/^Expiration date/), '1230')
    await userEvent.type(view.getByLabelText(/^Security code/), '123')
    await userEvent.type(view.getByLabelText(/^Name on card/), 'Jane Doe')
    await fireEvent.click(buttonByText('Update', panel))
    await waitFor(() => expect(panel.textContent).toContain('Ending in 4444'))
    expect(panel.querySelector('[data-brand="mastercard"]')).not.toBeNull()
    expect(panel.querySelector('[data-slot="payment-card-form"]')).toBeNull()
  })

  describe('a card kept with Update', () => {
    const openWithNewCard = async () => {
      const view = renderPage({
        props: { upgradeOpen: true, cardLast4: '4242', cardBrand: 'amex' }
      })
      const panel = await waitFor(() => {
        expect(dialog()?.textContent).toContain('Ending in 4242')
        return dialog() as HTMLElement
      })
      expect(panel.querySelector('[data-brand="amex"]')).not.toBeNull()
      await fireEvent.click(buttonByText('Change', panel))
      await userEvent.fill(await view.findByLabelText(/^Card number/), '5555555555554444')
      await userEvent.fill(view.getByLabelText(/^Expiration date/), '1230')
      await userEvent.fill(view.getByLabelText(/^Security code/), '123')
      await userEvent.fill(view.getByLabelText(/^Name on card/), 'Jane Doe')
      await fireEvent.click(buttonByText('Update', panel))
      await waitFor(() => expect(panel.textContent).toContain('Ending in 4444'))
      return { view, panel }
    }
    const upgradeOf = (view: ReturnType<typeof render>, index = 0) =>
      view.emitted<unknown[]>('upgrade')?.[index]?.[1]

    it('is sent by Upgrade, also after another Change is cancelled', async () => {
      const { view, panel } = await openWithNewCard()
      await fireEvent.click(buttonByText('Upgrade', panel))
      expect(upgradeOf(view)).toMatchObject({ card: { number: '5555555555554444' } })
      await fireEvent.click(buttonByText('Change', panel))
      const form = panel.querySelector('[data-slot="payment-card-form"]')?.parentElement
      await fireEvent.click(buttonByText('Cancel', form as HTMLElement))
      await waitFor(() => expect(panel.textContent).toContain('Ending in 4444'))
      await fireEvent.click(buttonByText('Upgrade', panel))
      expect(upgradeOf(view, 1)).toMatchObject({ card: { number: '5555555555554444' } })
    })

    it('asks before Cancel drops it, and the next open names the card on file', async () => {
      const { view, panel } = await openWithNewCard()
      const cancels = Array.from(panel.querySelectorAll('button')).filter(
        (button) => labelOf(button) === 'Cancel'
      )
      await fireEvent.click(cancels.at(-1) as HTMLElement)
      const leave = await view.findByRole('alertdialog')
      expect(view.emitted('update:upgradeOpen')).toBeUndefined()
      await fireEvent.click(within(leave).getByRole('button', { name: /^Discard/ }))
      await waitFor(() => expect(view.emitted('update:upgradeOpen')?.at(-1)).toEqual([false]))
      await view.rerender({ upgradeOpen: false })
      await view.rerender({ upgradeOpen: true })
      await waitFor(() => expect(dialog()?.textContent).toContain('Ending in 4242'))
    })

    it('becomes the card on file once the upgrade succeeds, and is dropped on a decline', async () => {
      const { view, panel } = await openWithNewCard()
      await view.rerender({ declined: true })
      await waitFor(() => expect(panel.textContent).toContain('The card was declined'))
      const form = panel.querySelector('[data-slot="payment-card-form"]')?.parentElement
      await fireEvent.click(buttonByText('Cancel', form as HTMLElement))
      await waitFor(() => expect(panel.textContent).toContain('Ending in 4242'))
      cleanup()
      const second = await openWithNewCard()
      await second.view.rerender({ loading: true })
      await second.view.rerender({ loading: false })
      await waitFor(() =>
        expect(second.view.emitted('update:upgradeOpen')?.at(-1)).toEqual([false])
      )
      await second.view.rerender({ upgradeOpen: false })
      await second.view.rerender({ upgradeOpen: true })
      await waitFor(() => expect(dialog()?.textContent).toContain('Ending in 4444'))
    })
  })

  it('opens the card form under the declined alert, with the number focused', async () => {
    const view = renderPage({ props: { upgradeOpen: true } })
    await waitFor(() => expect(dialog()).not.toBeNull())
    await view.rerender({ declined: true })
    await waitFor(() => expect(dialog()?.textContent).toContain('The card was declined'))
    await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/^Card number/)))
    expect(view.getByLabelText(/^Card number/).getAttribute('aria-invalid')).not.toBe('true')
  })
})

describe('account-change-plan-drawer with no data', () => {
  it('shows the empty plan drawer and no sample plan when the page passes nothing', async () => {
    const view = render(AccountChangePlanDrawer)
    await fireEvent.click(view.getByRole('button', { name: 'Change plan' }))
    await waitFor(() => expect(dialog()?.textContent).toContain('No plans to compare'))
    expect(dialog()?.textContent).not.toContain('Enterprise')
  })

  it('names no card, address or price in the upgrade drawer when the page passes nothing', async () => {
    render(AccountChangePlanDrawer, { props: { upgradeOpen: true, plans: [] } })
    await waitFor(() => expect(dialog()?.textContent).toContain('No card on file'))
    expect(dialog()?.textContent).toContain('The price of this upgrade is not available yet.')
    expect(dialog()?.textContent).not.toContain('8888')
    expect(dialog()?.textContent).not.toContain('Use the same information as my account')
    expect(dialog()?.querySelector<HTMLInputElement>('[name="postalCode"]')?.value).toBe('')
  })
})

describe('account-change-plan-drawer#NoCard', () => {
  it('asks for a card before Upgrade', async () => {
    const view = render(NoCard)
    const panel = await waitFor(() => {
      expect(dialog()?.textContent).toContain('No card on file')
      return dialog() as HTMLElement
    })
    expect(buttonByText('Add card', panel)).toBeTruthy()
    await fireEvent.click(buttonByText('Upgrade', panel))
    await waitFor(() => expect(document.activeElement).toBe(view.getByLabelText(/^Card number/)))
    await expectNoA11yViolations(panel)
  })
})

describe('account-change-plan-drawer#Checkout', () => {
  it('requires the terms before Upgrade and focuses the checkbox', async () => {
    const view = render(Checkout)
    const panel = await waitFor(() => {
      expect(dialog()?.textContent).toContain('Upgrade to Pro')
      return dialog() as HTMLElement
    })
    expect(panel.textContent).toContain('Due today')
    expect(buttonByText('Upgrade', panel).getAttribute('aria-keyshortcuts')).toBe(
      'Meta+Enter Control+Enter'
    )
    await fireEvent.click(buttonByText('Upgrade', panel))
    await waitFor(() =>
      expect(panel.textContent).toContain(
        'Accept the Terms of Service and the Privacy Policy to upgrade.'
      )
    )
    const terms = view.getByLabelText(/I accept the/)
    await waitFor(() => expect(document.activeElement).toBe(terms))
    await fireEvent.click(terms)
    expect(panel.textContent).not.toContain('Accept the Terms of Service and the Privacy Policy')
    await expectNoA11yViolations(panel)
  })
})
