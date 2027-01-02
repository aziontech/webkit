import { cleanup, fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'

import AccountUsage from '../../../../blocks/account/account-usage/account-usage.vue'
import { sampleLimits, samplePlan } from '../../../../blocks/account/account-usage/sample'
import Empty from '../../../../blocks/account/account-usage/variants/empty.vue'
import ErrorState from '../../../../blocks/account/account-usage/variants/error.vue'
import Loading from '../../../../blocks/account/account-usage/variants/loading.vue'
import NoSubscription from '../../../../blocks/account/account-usage/variants/no-subscription.vue'
import ConfigProvider from '../../../components/layout/config-provider/config-provider.vue'
import { expectNoA11yViolations } from '../../axe'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountUsage, {
    ...options,
    props: { limits: sampleLimits, plan: samplePlan, ...options.props }
  })

afterEach(() => cleanup())

describe('account/account-usage', () => {
  it('bands the limits by product family and names the plan', async () => {
    const view = renderPage()
    const bands = view.getAllByTestId('usage-bands__band')
    expect(bands.map((band) => band.querySelector('h2')?.textContent?.trim())).toEqual([
      'Build',
      'Secure',
      'Store',
      'Observe'
    ])
    expect(view.getAllByTestId('usage-bands__item')).toHaveLength(6)
    expect(view.getByTestId('account-usage__plan').textContent).toContain('Pro Plan')
    await expectNoA11yViolations(view.container)
  })

  it('writes usage with Latin digits in a locale that has its own', () => {
    const view = render(ConfigProvider, {
      props: { locale: 'ar-EG' },
      slots: { default: () => h(AccountUsage, { limits: sampleLimits, plan: samplePlan }) }
    })
    const text = view.getAllByTestId('usage-bands__item').map((item) => item.textContent)
    expect(
      text
        .join(' ')
        .match(/\p{Decimal_Number}/gu)
        ?.join('')
    ).toMatch(/^[0-9]+$/)
  })

  it('colours a bar blue inside the limit and yellow near it', () => {
    const view = renderPage()
    const storage = view.getByRole('progressbar', { name: 'Object Storage used' })
    expect(storage.getAttribute('aria-valuenow')).toBe('88')
    expect(storage.closest('[data-severity]')?.getAttribute('data-severity')).toBe('warning')
    const sql = view.getByRole('progressbar', { name: 'SQL Database storage used' })
    expect(sql.closest('[data-severity]')?.getAttribute('data-severity')).toBe('info')
    expect(
      view.getAllByTestId('usage-bands__near-count').map((tag) => tag.textContent?.trim())
    ).toEqual(['1 Near Limit', '1 Near Limit'])
  })

  it('puts limits with no group in one Plan limits band', () => {
    const limits = sampleLimits.map(({ group: _group, ...limit }) => limit)
    const view = render(AccountUsage, { props: { limits, plan: 'Pro' } })
    const bands = view.getAllByTestId('usage-bands__band')
    expect(bands).toHaveLength(1)
    expect(bands[0]?.querySelector('h2')?.textContent?.trim()).toBe('Plan limits')
  })

  it('says there is no plan, never a sample, when nothing is passed', () => {
    const view = render(AccountUsage)
    expect(view.getByTestId('account-usage__no-subscription')).toBeTruthy()
    expect(view.container.textContent).not.toContain(sampleLimits[0]!.label)
  })

  it('emits change-plan from the heading', async () => {
    const view = renderPage()
    await fireEvent.click(view.getByRole('button', { name: 'Change plan' }))
    expect(view.emitted<unknown[]>('change-plan')).toHaveLength(1)
  })

  it('offers Choose a plan without a plan, and no usage with no limits', async () => {
    const none = render(NoSubscription)
    expect(none.getByTestId('account-usage__no-subscription')).toBeTruthy()
    expect(none.queryByRole('button', { name: 'Change plan' })).toBeNull()
    expect(none.queryByTestId('account-usage__plan')).toBeNull()
    none.unmount()
    const view = render(AccountUsage, { props: { plan: null } })
    await fireEvent.click(view.getByRole('button', { name: 'Choose a plan' }))
    expect(view.emitted<unknown[]>('change-plan')).toHaveLength(1)
    view.unmount()
    const empty = render(Empty)
    expect(empty.getByTestId('account-usage__empty').textContent).toContain('No usage yet')
  })

  it('shows skeletons while loading and Try again after a failed load', async () => {
    const loading = render(Loading)
    expect(loading.getByRole('status', { name: 'Loading the usage' })).toBeTruthy()
    expect(loading.queryByTestId('usage-bands__band')).toBeNull()
    expect(loading.queryByTestId('account-usage__plan')).toBeNull()
    loading.unmount()
    const failed = render(ErrorState)
    expect(failed.container.textContent).toContain('The usage could not be loaded.')
    expect(failed.queryByTestId('usage-bands__band')).toBeNull()
    expect(failed.queryByTestId('account-usage__plan')).toBeNull()
    failed.unmount()
    const view = render(AccountUsage, { props: { error: 'Failed.' } })
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('retry')).toHaveLength(1)
  })
})

describe('account/account-usage labels', () => {
  it('rewords the page and its bands through labels', () => {
    const view = renderPage({
      props: {
        labels: {
          title: 'Uso',
          changePlan: 'Mudar plano',
          nearLimit: (count: number) => `${count} quase no teto`,
          usedAriaLabel: (label: string) => `${label} usado`
        }
      }
    })
    expect(view.getByRole('heading', { name: 'Uso' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Mudar plano' })).toBeTruthy()
    expect(view.getAllByTestId('usage-bands__near-count')[0]?.textContent).toContain(
      '1 quase no teto'
    )
    expect(view.getByRole('progressbar', { name: 'Object Storage usado' })).toBeTruthy()
    expect(view.container.querySelector('[data-block="account/account-usage"]')).not.toBeNull()
  })
})
