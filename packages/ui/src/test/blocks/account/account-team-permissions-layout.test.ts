import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import AccountTeamPermissions from '../../../../blocks/account/account-team-permissions/account-team-permissions.vue'
import { sampleTeams } from '../../../../blocks/account/account-team-permissions/sample'
import CreateTeam from '../../../../blocks/account/account-team-permissions/variants/create-team.vue'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountTeamPermissions, { ...options, props: { teams: sampleTeams, ...options.props } })

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

describe('account/account-team-permissions layout', () => {
  it('rules the seam above each area but the first, whose edge the header draws', async () => {
    await page.viewport(1280, 900)
    const view = render(CreateTeam)
    for (let i = 0; i < 6; i += 1) await frame()
    const bodies = [
      ...view.container.querySelectorAll<HTMLElement>('tbody[data-slot="table-body"]')
    ]
    expect(bodies.length).toBeGreaterThan(1)
    const seams = bodies.map((body) => parseFloat(getComputedStyle(body).borderTopWidth) > 0)
    expect(seams).toEqual(bodies.map((_, index) => index > 0))
  })

  it.each([{}, { teams: [], loading: true }])(
    'shows every header label whole (%o)',
    async (props) => {
      await page.viewport(1280, 900)
      const view = renderPage({ props })
      for (let i = 0; i < 6; i += 1) await frame()
      const clipped = [...view.container.querySelectorAll<HTMLElement>('th *')]
        .filter((el) => el.children.length === 0 && el.textContent?.trim())
        .filter((el) => el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.textContent?.trim())
      expect(clipped).toEqual([])
    }
  )
})
