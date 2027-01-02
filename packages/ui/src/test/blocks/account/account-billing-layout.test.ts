import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import AccountBilling from '../../../../blocks/account/account-billing/account-billing.vue'
import {
  sampleSubscription,
  sampleUpdatedAt,
  sampleUsage
} from '../../../../blocks/account/account-billing/sample'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountBilling, {
    ...options,
    props: {
      subscription: sampleSubscription,
      usage: sampleUsage,
      updatedAt: sampleUpdatedAt,
      ...options.props
    }
  })

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  await page.viewport(1280, 900)
})

const boxOf = (node: Node, start: number, end: number) => {
  const range = document.createRange()
  range.setStart(node, start)
  range.setEnd(node, end)
  return range.getBoundingClientRect()
}

describe('account/account-billing layout', () => {
  it('keeps the used amount before its unit in right-to-left', async () => {
    document.documentElement.dir = 'rtl'
    const view = renderPage()
    const value = view.getByText('88 GB of 100 GB').firstChild as Text
    const text = value.data
    const amount = boxOf(value, text.indexOf('88'), text.indexOf('88') + 2)
    const limit = boxOf(value, text.indexOf('100'), text.indexOf('100') + 3)
    expect(amount.right).toBeLessThan(limit.left)
  })

  it('keeps Refresh on the row of the time it refreshes on a phone', async () => {
    await page.viewport(390, 900)
    const view = renderPage()
    const time = view.getByText(/^Updated /).getBoundingClientRect()
    const refresh = view.getByRole('button', { name: /refresh/i }).getBoundingClientRect()
    expect(refresh.top).toBeLessThan(time.bottom)
    expect(refresh.bottom).toBeGreaterThan(time.top)
  })
})
