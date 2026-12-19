import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import OauthConsent from '../../../../blocks/auth/auth-sign-in/variants/oauth-consent.vue'

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

describe('auth/auth-sign-in layout', () => {
  it.each(['ltr', 'rtl'] as const)(
    'keeps the signed-in email under the name, on the start edge (%s)',
    async (dir) => {
      await page.viewport(390, 900)
      document.documentElement.dir = dir
      const view = render(OauthConsent)
      await frame()
      await frame()
      const name = view.getByTitle('John Smith').getBoundingClientRect()
      const email = view.getByTitle('john.smith@example.com').getBoundingClientRect()
      if (dir === 'rtl') expect(Math.abs(email.right - name.right)).toBeLessThanOrEqual(1)
      else expect(Math.abs(email.left - name.left)).toBeLessThanOrEqual(1)
    }
  )
})
