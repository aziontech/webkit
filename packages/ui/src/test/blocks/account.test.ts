import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import type { Component } from 'vue'

import AccountActivityHistory from '../../../blocks/account/account-activity-history/account-activity-history.vue'
import ActivityHistoryNoMatch from '../../../blocks/account/account-activity-history/variants/no-match.vue'
import AccountMfaSettings from '../../../blocks/account/account-mfa-settings/account-mfa-settings.vue'
import AccountPersonalTokens from '../../../blocks/account/account-personal-tokens/account-personal-tokens.vue'
import PersonalTokensNoMatch from '../../../blocks/account/account-personal-tokens/variants/no-match.vue'
import AccountTeamPermissions from '../../../blocks/account/account-team-permissions/account-team-permissions.vue'
import AccountUsers from '../../../blocks/account/account-users/account-users.vue'
import UsersNoMatch from '../../../blocks/account/account-users/variants/no-match.vue'
import { useToastRegion } from '../toast-region'

useToastRegion()

afterEach(() => cleanup())

const NARROW_HIDDEN = '@max-sm/table:hidden'

const cases: [string, Component, string[]][] = [
  ['account-activity-history', AccountActivityHistory, ['Date', 'Category', 'User', 'IP address']],
  ['account-mfa-settings', AccountMfaSettings, ['MFA', 'Method', 'Set up']],
  ['account-personal-tokens', AccountPersonalTokens, ['Status']],
  ['account-team-permissions', AccountTeamPermissions, ['Status']],
  ['account-users', AccountUsers, ['Role', 'Status']]
]

describe('account blocks on a phone', () => {
  it.each(cases)(
    '%s drops the columns its phone summary repeats from a narrow table',
    async (_, block, repeated) => {
      const view = render(block)
      const headers = await waitFor(() => {
        expect(view.container.querySelector('[data-slot="narrow-summary"]')).toBeTruthy()
        return view.getAllByRole('columnheader')
      })
      const labelOf = (header: HTMLElement) =>
        (header.textContent ?? '').replace(/Sort by.*$/, '').trim()
      const hidden = headers.filter((header) => header.classList.contains(NARROW_HIDDEN))
      expect(hidden.map(labelOf)).toEqual(repeated)
    }
  )
})

describe('the no-match state of the account blocks', () => {
  it.each([
    ['account-activity-history', ActivityHistoryNoMatch, 'No matching events'],
    ['account-users', UsersNoMatch, 'No matching users'],
    ['account-personal-tokens', PersonalTokensNoMatch, 'No matching tokens']
  ])(
    '%s says nothing matches in a status region with Clear filters, never empty or failed',
    async (_name, variant, title) => {
      const view = render(variant)
      const status = await waitFor(() => {
        const found = Array.from(
          view.container.querySelectorAll('[role="status"], [data-slot="list-state"]')
        ).find((node) => node.textContent?.includes(title))
        expect(found).toBeTruthy()
        return found as HTMLElement
      })
      expect(view.container.querySelector('[role="alert"]')).toBeNull()
      expect(
        Array.from(status.querySelectorAll('button')).some(
          (button) => button.textContent?.trim() === 'Clear filters'
        )
      ).toBe(true)
      expect(
        Array.from(view.container.querySelectorAll('button')).filter(
          (button) =>
            button.textContent?.trim() === 'Clear filters' ||
            button.getAttribute('aria-label') === 'Clear filters'
        )
      ).toHaveLength(1)
    }
  )
})
