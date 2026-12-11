import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import AccountTeamPermissions from '../../../../blocks/account/account-team-permissions/account-team-permissions.vue'

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

describe('account/account-team-permissions layout', () => {
  it.each([{}, { loading: true }])('shows every header label whole (%o)', async (props) => {
    await page.viewport(1280, 900)
    const view = render(AccountTeamPermissions, { props })
    for (let i = 0; i < 6; i += 1) await frame()
    const clipped = [...view.container.querySelectorAll<HTMLElement>('th *')]
      .filter((el) => el.children.length === 0 && el.textContent?.trim())
      .filter((el) => el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 1)
      .map((el) => el.textContent?.trim())
    expect(clipped).toEqual([])
  })
})
