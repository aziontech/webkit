import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import AccountUsers from '../../../../blocks/account/account-users/account-users.vue'
import {
  sampleInviteTeams,
  sampleTeams,
  sampleUsers
} from '../../../../blocks/account/account-users/sample'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountUsers, {
    ...options,
    props: {
      users: sampleUsers,
      teams: sampleTeams,
      inviteTeams: sampleInviteTeams,
      ...options.props
    }
  })

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

describe('account/account-users layout', () => {
  it.each(['ltr', 'rtl'] as const)(
    'keeps a name beside its avatar on a phone, whatever the direction of its text (%s)',
    async (dir) => {
      await page.viewport(390, 900)
      document.documentElement.dir = dir
      const view = renderPage()
      await settle()
      const name = view.container.querySelector<HTMLElement>('td span[dir="auto"]')!
      const avatar = name.closest('td')!.querySelector<HTMLElement>('[data-testid="avatar"]')!
      const text = document.createRange()
      text.selectNodeContents(name)
      const nameBox = text.getBoundingClientRect()
      const avatarBox = avatar.getBoundingClientRect()
      const gap = dir === 'rtl' ? avatarBox.left - nameBox.right : nameBox.left - avatarBox.right
      expect(gap).toBeGreaterThanOrEqual(0)
      expect(gap).toBeLessThanOrEqual(16)
    }
  )
})
