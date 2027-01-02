import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import AccountUsage from '../../../../blocks/account/account-usage/account-usage.vue'
import { sampleLimits, samplePlan } from '../../../../blocks/account/account-usage/sample'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountUsage, {
    ...options,
    props: { limits: sampleLimits, plan: samplePlan, ...options.props }
  })

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute('dir')
})

describe('account/account-usage layout', () => {
  it.each(['ltr', 'rtl'])(
    'keeps the percentage apart from the included amount in %s',
    async (dir) => {
      await page.viewport(1280, 900)
      document.documentElement.dir = dir
      const view = renderPage()
      for (const item of view.getAllByTestId('usage-bands__item')) {
        const [included, percent] = [...item.querySelectorAll('p bdi')]
          .slice(-2)
          .map((part) => part.getBoundingClientRect())
        const gap =
          dir === 'rtl' ? included!.left - percent!.right : percent!.left - included!.right
        expect(gap).toBeGreaterThanOrEqual(8)
      }
    }
  )
})
