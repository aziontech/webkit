import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import AccountOnboardingForm from '../../../../blocks/account/account-onboarding-form/account-onboarding-form.vue'
import { ONBOARDING_FORM_COPY } from '../../../../blocks/account/account-onboarding-form/onboarding-form-copy'
import { accentsOf } from '../../../../blocks/account/account-onboarding-form/onboarding-form-data'
import {
  sampleAccount,
  samplePlans
} from '../../../../blocks/account/account-onboarding-form/sample'
import Plan from '../../../../blocks/account/account-onboarding-form/variants/plan.vue'
import Profile from '../../../../blocks/account/account-onboarding-form/variants/profile.vue'
import { useToastRegion } from '../../toast-region'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountOnboardingForm, {
    ...options,
    props: { account: sampleAccount, plans: samplePlans, ...options.props }
  })

useToastRegion()
const accents = accentsOf(ONBOARDING_FORM_COPY)
describe('account/account-onboarding-form', () => {
  it('rewords its steps and fields through labels', () => {
    const view = renderPage({
      props: {
        labels: {
          organizationStepTitle: 'Crie sua organização',
          fullName: 'Seu nome completo',
          accentOrange: 'Laranja',
          continue: 'Continuar'
        }
      }
    })
    expect(view.container.textContent).toContain('Crie sua organização')
    expect(view.container.textContent).toContain('Seu nome completo')
    expect(view.getByRole('radio', { name: 'Laranja' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Continuar' })).toBeTruthy()
    expect(view.container.textContent).toContain('Organization name')
  })

  it('picks the mark color with the swatch picker and lays the usage and roles out in columns', () => {
    const marks = renderPage()
    const markGroup = marks.getByRole('radiogroup', { name: 'Organization mark' })
    expect(markGroup.dataset.slot).toBe('color-swatch-picker')
    expect(within(markGroup).getAllByRole('radio')).toHaveLength(accents.length)
    marks.unmount()
    const profile = render(Profile)
    const roles = profile.getByRole('radiogroup', { name: 'What best describes your role?' })
    expect(roles.parentElement?.classList.contains('[&>[role=radiogroup]]:grid-cols-2!')).toBe(true)
  })

  it('repaints the mark beside the swatches with the color picked', async () => {
    const view = renderPage()
    const group = view.getByRole('radiogroup', { name: 'Organization mark' })
    await userEvent.click(within(group).getByRole('radio', { name: 'Blue' }))
    expect((within(group).getByRole('radio', { name: 'Blue' }) as HTMLInputElement).checked).toBe(
      true
    )
    expect(view.container.innerHTML).toContain('var(--info-mark)')
  })

  it('builds each named mark swatch from its own hue', () => {
    const hues: Record<string, RegExp> = {
      orange: /^var\(--(primary|warning)\)$/,
      green: /^var\(--success(-mark)?\)$/,
      red: /^var\(--(danger(-mark)?|primary)\)$/,
      yellow: /^var\(--(warning(-mark)?|primary)\)$/
    }
    for (const [value, hue] of Object.entries(hues)) {
      const accent = accents.find((item) => item.value === value)
      expect(
        accent?.colors.every((color) => hue.test(color)),
        value
      ).toBe(true)
    }
  })

  it('paints each named mark mostly in the colour it is named after', () => {
    for (const accent of accents.filter((item) => item.value !== 'gray')) {
      const lead = accent.colors[0]
      expect(accent.colors.filter((color) => color === lead).length, accent.label).toBeGreaterThan(
        accent.colors.length / 2
      )
    }
  })

  it('fades the preview on its end edge in either direction', () => {
    const view = renderPage()
    const faded = view.container.querySelector('[class*="mask-b-from-80%"]') as HTMLElement
    expect(faded.classList).toContain('ltr:mask-r-from-72%')
    expect(faded.classList).toContain('rtl:mask-l-from-72%')
  })

  it('renders the step card on the layout column, with a progress bar over the step', async () => {
    const view = renderPage()
    const column = view.container.querySelector('.layout-column.layout-boundary')
    expect(column).not.toBeNull()
    const bar = view.getByRole('progressbar', { name: 'Step 1 of 3' })
    expect(bar.getAttribute('aria-valuenow')).toBe('1')
    expect(bar.getAttribute('aria-valuemax')).toBe('3')
    expect(view.queryByTestId('wizard')).toBeNull()
    expect(view.getByRole('heading', { level: 1, name: 'Create your organization' })).toBeTruthy()
    expect(view.getByText('Step 1 of 3')).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Back' })).toBeNull()
  })

  it('moves the bar and the heading with the step, and Back keeps the answers', async () => {
    const view = render(Plan)
    expect(
      view.getByRole('progressbar', { name: 'Step 2 of 3' }).getAttribute('aria-valuenow')
    ).toBe('2')
    await fireEvent.click(view.getByRole('button', { name: 'Back' }))
    const heading = await view.findByRole('heading', {
      level: 1,
      name: 'Create your organization'
    })
    await waitFor(() => expect(document.activeElement).toBe(heading))
    expect(
      (view.getByRole('textbox', { name: /Your full name/ }) as globalThis.HTMLInputElement).value
    ).toBe('Jane Doe')
  })

  it('slides the next step in from the end and the previous one from the start, never on first paint', async () => {
    const view = renderPage({
      props: {
        defaultValues: { fullName: 'Jane Doe', organizationName: 'Acme Inc.', plan: 'free' }
      }
    })
    const stepOf = (title: string) =>
      view
        .getByRole('heading', { level: 1, name: title })
        .closest('form')!
        .querySelector('[data-enter-from], header + div') as HTMLElement
    expect(stepOf('Create your organization').hasAttribute('data-enter-from')).toBe(false)
    await fireEvent.click(view.getByRole('button', { name: 'Continue' }))
    await view.findByRole('heading', { level: 1, name: 'Select your plan' })
    expect(stepOf('Select your plan').dataset.enterFrom).toBe('end')
    await fireEvent.click(view.getByRole('button', { name: 'Continue' }))
    await view.findByRole('heading', { level: 1, name: 'Tell us about your work' })
    expect(stepOf('Tell us about your work').dataset.enterFrom).toBe('end')
    await fireEvent.click(view.getByRole('button', { name: 'Back' }))
    await view.findByRole('heading', { level: 1, name: 'Select your plan' })
    expect(stepOf('Select your plan').dataset.enterFrom).toBe('start')
    await fireEvent.click(view.getByRole('button', { name: 'Back' }))
    await view.findByRole('heading', { level: 1, name: 'Create your organization' })
    expect(stepOf('Create your organization').dataset.enterFrom).toBe('start')
  })

  it("focuses the open step's first field on mount, unless autofocus is off", async () => {
    const view = renderPage()
    const fullName = view.getByRole('textbox', { name: /Your full name/ })
    await waitFor(() => expect(document.activeElement).toBe(fullName))
    view.unmount()
    const plan = render(Plan)
    await waitFor(() =>
      expect((document.activeElement as HTMLInputElement | null)?.type).toBe('radio')
    )
    plan.unmount()
    const quiet = renderPage({ props: { autofocus: false } })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(quiet.container.contains(document.activeElement)).toBe(false)
  })

  it('gates Continue on the required fields, then moves to the plan step', async () => {
    const view = renderPage()
    await fireEvent.click(view.getByRole('button', { name: 'Continue' }))
    expect(view.getAllByText('This field is required.')).toHaveLength(2)
    expect(view.getByRole('heading', { level: 1, name: 'Create your organization' })).toBeTruthy()
    await fireEvent.update(view.getByRole('textbox', { name: /Your full name/ }), 'Jane Doe')
    await fireEvent.update(view.getByRole('textbox', { name: /Organization name/ }), 'Acme Inc.')
    await fireEvent.click(view.getByRole('button', { name: 'Continue' }))
    expect(await view.findByRole('heading', { level: 1, name: 'Select your plan' })).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Continue' }))
    expect(view.getByText('Select a plan to continue.')).toBeTruthy()
  })

  it('moves focus to the first invalid field when Continue cannot advance', async () => {
    const view = renderPage({ props: { autofocus: false } })
    await userEvent.click(view.getByRole('button', { name: 'Continue' }))
    const fullName = view.getByRole('textbox', { name: /Your full name/ })
    await waitFor(() => expect(document.activeElement).toBe(fullName))
    view.unmount()
  })

  it('greets with Hello until a name is typed, never with the email prefix', async () => {
    const view = renderPage()
    expect(view.container.textContent).toContain('Hello')
    expect(view.container.textContent).not.toMatch(/Hello, /)
    await fireEvent.update(view.getByRole('textbox', { name: /Your full name/ }), 'Jane Doe')
    expect(view.container.textContent).toContain('Hello, Jane Doe')
    view.unmount()
  })

  it('prints each plan description once on its card', async () => {
    const view = render(Plan)
    for (const description of [
      'Start free for personal projects and experimentation',
      'For growing projects with higher usage demand'
    ]) {
      expect(view.getAllByText(description)).toHaveLength(1)
    }
  })

  it('lists what the upgrade includes with PlanFeatureList', async () => {
    const view = render(Plan)
    await userEvent.click(view.getByRole('radio', { name: /Pro plan/ }))
    const drawer = await view.findByRole('dialog', { name: 'Upgrade to Pro' })
    const list = within(drawer).getByTestId('plan-feature-list')
    expect(within(list).getAllByRole('listitem').length).toBeGreaterThan(3)
    expect(
      within(drawer).getByRole('button', { name: 'Upgrade' }).getAttribute('aria-keyshortcuts')
    ).toBe('Meta+Enter Control+Enter')
  })

  it(
    'checks the new card with PaymentCardForm before Update keeps it',
    { timeout: 30_000 },
    async () => {
      const view = render(Plan)
      await userEvent.click(view.getByRole('radio', { name: /Pro plan/ }))
      const drawer = await view.findByRole('dialog', { name: 'Upgrade to Pro' })
      await userEvent.click(within(drawer).getByRole('button', { name: 'Change' }))
      const number = await within(drawer).findByLabelText(/^Card number/)
      await waitFor(() => expect(document.activeElement).toBe(number))
      await userEvent.click(within(drawer).getByRole('button', { name: 'Update' }))
      await waitFor(() =>
        expect(within(drawer).getAllByText('This field is required.')).toHaveLength(4)
      )
      await userEvent.fill(number, '4242424242424242')
      await userEvent.fill(within(drawer).getByLabelText(/^Expiration date/), '1230')
      await userEvent.fill(within(drawer).getByLabelText(/^Security code/), '123')
      await userEvent.fill(within(drawer).getByLabelText(/^Name on card/), 'Jane Doe')
      await userEvent.click(within(drawer).getByRole('button', { name: 'Update' }))
      await waitFor(() => expect(drawer.textContent).toContain('Ending in 4242'))
      const change = () => within(drawer).getByRole('button', { name: 'Change' })
      await waitFor(() => expect(document.activeElement).toBe(change()))
      await userEvent.click(change())
      await within(drawer).findByLabelText(/^Card number/)
      await userEvent.click(within(drawer).getAllByRole('button', { name: 'Cancel' })[0]!)
      await waitFor(() => expect(document.activeElement).toBe(change()))
    }
  )

  it('ends on Create organization, which asks for both answers first', async () => {
    const view = render(Profile)
    const create = await view.findByRole('button', { name: 'Create organization' })
    await fireEvent.click(create)
    expect(view.getAllByText('Select one to continue.')).toHaveLength(2)
  })

  it('emits submit with every answer instead of faking the create request', async () => {
    const view = renderPage({
      props: {
        step: 2,
        defaultValues: {
          fullName: 'Jane Doe',
          organizationName: 'Acme Inc.',
          plan: 'free',
          usage: 'work',
          role: 'team_lead'
        }
      }
    })
    await fireEvent.click(await view.findByRole('button', { name: 'Create organization' }))
    const [event, values] = view.emitted('submit')![0] as [Event, Record<string, unknown>]
    expect(event).toBeInstanceOf(Event)
    expect(values).toMatchObject({
      fullName: 'Jane Doe',
      organizationName: 'Acme Inc.',
      plan: 'free',
      usage: 'work',
      role: 'team_lead',
      session: false,
      billingPeriod: 'yearly'
    })
    expect(view.queryByText('Organization created.')).toBeNull()
    await view.rerender({ loading: true })
    await view.rerender({ loading: false })
    expect(await view.findByText('Organization created.')).toBeTruthy()
  })

  it('cancels from the header with the DOM event first and starts the form over', async () => {
    const view = renderPage({
      props: { step: 1, defaultValues: { fullName: 'Jane Doe', organizationName: 'Acme Inc.' } }
    })
    await userEvent.click(view.getByRole('button', { name: ONBOARDING_FORM_COPY.cancelSetup }))
    const [event] = view.emitted('cancel')![0] as [MouseEvent]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(view.emitted('update:step')!.at(-1)).toEqual([0])
    expect((view.getByRole('textbox', { name: /Your full name/ }) as HTMLInputElement).value).toBe(
      ''
    )
  })

  it('keeps Cancel setup locked while the organization is being created', async () => {
    const view = render(AccountOnboardingForm, {
      props: { step: 2, loading: true, labels: { cancelSetup: 'Cancelar configuração' } }
    })
    const cancel = view.getByRole('button', { name: 'Cancelar configuração' })
    await fireEvent.click(cancel)
    expect(view.emitted('cancel')).toBeUndefined()
  })

  it('shows the error it is given with Try again', async () => {
    const view = render(AccountOnboardingForm, {
      props: {
        step: 2,
        error: 'The API answered 503.',
        defaultValues: {
          fullName: 'Jane Doe',
          organizationName: 'Acme Inc.',
          plan: 'free',
          usage: 'work',
          role: 'other'
        }
      }
    })
    expect(await view.findByText('The API answered 503.')).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('submit')).toHaveLength(1)
  })

  it('renders the plans and the account it is given instead of the sample', async () => {
    const view = render(AccountOnboardingForm, {
      props: {
        step: 1,
        account: {
          email: 'jane.doe@example.com',
          address: {
            country: 'United States',
            postalCode: '94105',
            state: 'California',
            city: 'San Francisco',
            line1: '100 Market Street',
            line2: ''
          },
          cardLast4: '4242'
        },
        plans: [
          {
            value: 'starter',
            label: 'Starter for small teams',
            description: 'A plan given by the page',
            ariaLabel: 'Starter plan, $5/mo.',
            name: 'Starter',
            price: '$5/mo'
          }
        ]
      }
    })
    expect(await view.findByRole('radio', { name: /Starter plan/ })).toBeTruthy()
    expect(view.queryByRole('radio', { name: /Pro plan/ })).toBeNull()
    expect(view.getAllByText('A plan given by the page')).toHaveLength(1)
    expect(view.getByText('$5/mo')).toBeTruthy()
    expect(view.container.textContent).toContain('jane.doe@example.com')
    expect(view.container.textContent).not.toContain('myemail@example.com')
  })

  it('focuses the plans, tied to the message, when Continue finds none picked', async () => {
    const view = render(Plan)
    await userEvent.click(view.getByRole('button', { name: 'Continue' }))
    const group = view.getByRole('radiogroup')
    await waitFor(() => expect(group.contains(document.activeElement)).toBe(true))
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(document.getElementById(group.getAttribute('aria-describedby')!)?.textContent).toContain(
      'Select a plan to continue.'
    )
  })

  it('focuses the first unanswered question when Create organization cannot advance', async () => {
    const view = render(Profile)
    await userEvent.click(view.getByRole('button', { name: 'Create organization' }))
    const [usage, role] = view.getAllByRole('radiogroup')
    await waitFor(() => expect(usage!.contains(document.activeElement)).toBe(true))
    expect(role!.getAttribute('aria-invalid')).toBe('true')
    await userEvent.click(within(usage!).getAllByRole('radio')[0]!)
    await userEvent.click(view.getByRole('button', { name: 'Create organization' }))
    await waitFor(() => expect(role!.contains(document.activeElement)).toBe(true))
    expect(usage!.getAttribute('aria-invalid')).not.toBe('true')
  })

  it('opens the step with the missing answer when Create organization needs it', async () => {
    const view = renderPage({
      props: {
        step: 2,
        defaultValues: {
          fullName: 'Jane Doe',
          organizationName: 'Acme Inc.',
          usage: 'work',
          role: 'other'
        }
      }
    })
    await userEvent.click(view.getByRole('button', { name: 'Create organization' }))
    expect(await view.findByText('Select a plan to continue.')).toBeTruthy()
    await waitFor(() =>
      expect(view.getByRole('radiogroup').contains(document.activeElement)).toBe(true)
    )
    expect(view.emitted('submit')).toBeUndefined()
  })

  it(
    'sends the card, period and address of the confirmed upgrade, whatever a cancelled one changed',
    { timeout: 30_000 },
    async () => {
      const view = renderPage({
        props: {
          step: 1,
          defaultValues: {
            fullName: 'Jane Doe',
            organizationName: 'Acme Inc.',
            usage: 'work',
            role: 'other'
          }
        }
      })
      const submitted = async () => {
        await userEvent.click(await view.findByRole('button', { name: 'Create organization' }))
        return view.emitted<unknown[]>('submit')!.at(-1)![1] as Record<string, unknown>
      }
      await userEvent.click(view.getByRole('radio', { name: /Pro plan/ }))
      const pro = await view.findByRole('dialog', { name: 'Upgrade to Pro' })
      await userEvent.click(within(pro).getByRole('radio', { name: 'Monthly' }))
      await userEvent.click(within(pro).getByRole('checkbox'))
      await userEvent.click(within(pro).getByRole('button', { name: 'Change' }))
      await userEvent.fill(await within(pro).findByLabelText(/^Card number/), '5555555555554444')
      await userEvent.fill(within(pro).getByLabelText(/^Expiration date/), '1230')
      await userEvent.fill(within(pro).getByLabelText(/^Security code/), '123')
      await userEvent.fill(within(pro).getByLabelText(/^Name on card/), 'Jane Doe')
      await userEvent.click(within(pro).getByRole('button', { name: 'Upgrade' }))
      const confirmed = {
        plan: 'pro',
        billingPeriod: 'monthly',
        billingAddress: { line1: '', postalCode: '' },
        card: { number: '5555555555554444', holder: 'Jane Doe' }
      }
      expect(await submitted()).toMatchObject(confirmed)

      await userEvent.click(view.getByRole('button', { name: 'Back' }))
      await userEvent.click(await view.findByRole('radio', { name: /Enterprise plan/ }))
      const enterprise = await view.findByRole('dialog', { name: 'Upgrade to Enterprise' })
      expect(enterprise.textContent).toContain('Ending in 4444')
      await userEvent.click(within(enterprise).getByRole('button', { name: 'Cancel' }))
      await waitFor(() => expect(view.queryByRole('dialog')).toBeNull())
      await userEvent.click(view.getByRole('button', { name: 'Continue' }))
      expect(await submitted()).toMatchObject(confirmed)
    }
  )

  it('shows the empty plan step and no sample account when the page passes nothing', async () => {
    const view = render(AccountOnboardingForm, { props: { step: 1 } })
    expect(await view.findByText('No plans to choose from')).toBeTruthy()
    expect(view.queryByRole('radiogroup')).toBeNull()
    expect(view.container.textContent).not.toContain(sampleAccount.email)
  })

  it('asks for a card before Upgrade when the account has none on file', async () => {
    const view = render(AccountOnboardingForm, { props: { step: 1, plans: samplePlans } })
    await userEvent.click(view.getByRole('radio', { name: /Pro plan/ }))
    const drawer = await view.findByRole('dialog', { name: 'Upgrade to Pro' })
    expect(drawer.textContent).toContain('No card on file')
    await userEvent.click(within(drawer).getByRole('button', { name: 'Upgrade' }))
    const number = await within(drawer).findByLabelText(/^Card number/)
    await waitFor(() => expect(document.activeElement).toBe(number))
    expect(view.emitted('update:step')).toBeUndefined()
  })
})
