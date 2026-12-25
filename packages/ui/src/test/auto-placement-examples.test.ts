import './reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import PopoverAutoPlacement from '../../examples/popover/auto-placement.vue'
import TooltipAutoPlacement from '../../examples/tooltip/auto-placement.vue'

afterEach(async () => {
  cleanup()
  await page.viewport(414, 896)
})

const sideOf = (selector: string) =>
  document.body.querySelector<HTMLElement>(selector)?.getAttribute('data-side')

describe('side="auto" examples resolve differently inside their scrolling list', () => {
  it('Popover: the first row opens below, a row at the bottom edge of the screen opens above', async () => {
    const { getAllByRole } = render(PopoverAutoPlacement)
    const list = getAllByRole('list')[0]!
    const triggers = getAllByRole('button', { name: 'Details' })
    const listBottom = list.getBoundingClientRect().bottom
    await page.viewport(414, Math.ceil(listBottom) + 8)
    const lastVisible = triggers
      .filter((t) => t.getBoundingClientRect().bottom <= listBottom)
      .at(-1)!

    await userEvent.click(triggers[0]!)
    await waitFor(() => expect(sideOf('[role="dialog"]')).toBe('bottom'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(document.body.querySelector('[role="dialog"]')).toBeNull())

    await userEvent.click(lastVisible)
    await waitFor(() => expect(sideOf('[role="dialog"]')).toBe('top'))
  })

  it('Tooltip: the first row has no room above and opens below, the second opens above', async () => {
    const { getAllByRole } = render(TooltipAutoPlacement)
    const first = getAllByRole('button')[0]!

    for (let step = 0; step < 3 && document.activeElement !== first; step++) {
      await userEvent.keyboard('{Tab}')
    }
    expect(document.activeElement).toBe(first)
    await waitFor(() => expect(sideOf('[role="tooltip"]')).toBe('bottom'))
    await userEvent.keyboard('{Tab}')
    await waitFor(() => {
      const tips = [...document.body.querySelectorAll<HTMLElement>('[role="tooltip"]')]
      expect(tips.at(-1)?.getAttribute('data-side')).toBe('top')
    })
  })
})
