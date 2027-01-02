import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import AccountSsoSettings from '../../../../blocks/account/account-sso-settings/account-sso-settings.vue'
import { samplePage } from '../../../../blocks/account/account-sso-settings/sample'
import { SSO_SETTINGS_COPY } from '../../../../blocks/account/account-sso-settings/sso-settings-copy'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

const factNamed = (root: Element, label: string) => {
  const term = [...root.querySelectorAll('dt')].find((item) => item.textContent?.trim() === label)
  return term!.parentElement!.getBoundingClientRect()
}

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  await page.viewport(1280, 900)
})

describe('account/account-sso-settings layout', () => {
  it.each(['ltr', 'rtl'] as const)(
    'puts the short facts side by side on a phone and scrolls nothing sideways (%s)',
    async (dir) => {
      await page.viewport(390, 900)
      document.documentElement.dir = dir
      const view = render(AccountSsoSettings, {
        props: { ...samplePage, domain: { ...samplePage.domain, status: 'pending' as const } }
      })
      await settle()

      const first = factNamed(view.container, SSO_SETTINGS_COPY.certificateExpires)
      const second = factNamed(view.container, SSO_SETTINGS_COPY.testedAt)
      expect(Math.abs(first.top - second.top)).toBeLessThan(2)
      expect(dir === 'ltr' ? first.left < second.left : first.left > second.left).toBe(true)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390)
    }
  )
})
