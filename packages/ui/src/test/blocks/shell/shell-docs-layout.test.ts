import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import AgentGuide from '../../../../blocks/shell/shell-docs/variants/agent-guide.vue'
import Reference from '../../../../blocks/shell/shell-docs/variants/reference.vue'
import Topic from '../../../../blocks/shell/shell-docs/variants/topic.vue'

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}
const widths = [1280, 390] as const
const dirs = ['ltr', 'rtl'] as const
const cases = widths.flatMap((width) => dirs.map((dir) => [width, dir] as const))

describe('shell/shell-docs layout', () => {
  it.each(cases)(
    'runs the related page dividers edge to edge of the frame (%i, %s)',
    async (width, dir) => {
      await page.viewport(width, 900)
      document.documentElement.dir = dir
      const view = render(Topic)
      await settle()
      const items = Array.from(
        view.container.querySelectorAll<HTMLElement>('[data-testid="doc-item"]')
      )
      expect(items.length).toBeGreaterThan(0)
      const box = items[0]!.closest('[data-slot="registration-frame"]')!.getBoundingClientRect()
      for (const item of items) {
        const row = item.getBoundingClientRect()
        expect(Math.abs(row.left - box.left)).toBeLessThanOrEqual(2)
        expect(Math.abs(box.right - row.right)).toBeLessThanOrEqual(2)
      }
    }
  )

  it('sets the related list as far under its heading as the section cards', async () => {
    const view = render(Topic)
    await settle()
    const gapUnder = (id: string) => {
      const heading = view.container.querySelector(`#${id}`)!.closest('h2')!
      return Math.round(
        heading.nextElementSibling!.getBoundingClientRect().top -
          heading.getBoundingClientRect().bottom
      )
    }
    expect(gapUnder('related-pages')).toBe(gapUnder('in-this-section'))
  })

  it.each(cases)('keeps every MCP tool name inside its cell (%i, %s)', async (width, dir) => {
    await page.viewport(width, 900)
    document.documentElement.dir = dir
    const view = render(AgentGuide)
    await settle()
    const chips = Array.from(view.container.querySelectorAll<HTMLElement>('td code'))
    expect(chips.length).toBeGreaterThan(0)
    for (const chip of chips) {
      const cell = chip.closest('td')!.getBoundingClientRect()
      const box = chip.getBoundingClientRect()
      expect(box.left).toBeGreaterThanOrEqual(cell.left - 1)
      expect(box.right).toBeLessThanOrEqual(cell.right + 1)
    }
  })

  it.each(widths)(
    'spaces the button row and the code block from the paragraph above (%i)',
    async (width) => {
      await page.viewport(width, 900)
      const view = render(Reference)
      await settle()
      const quickstart = view.getByRole('link', { name: 'Quickstart' })
      const row = quickstart.closest('[data-doc-chrome]')!
      const lead = row.previousElementSibling!
      expect(
        row.getBoundingClientRect().top - lead.getBoundingClientRect().bottom
      ).toBeGreaterThanOrEqual(16)
      const code = view.container.querySelector<HTMLElement>('[data-testid="code-block"]')!
      const before = code.previousElementSibling!
      expect(
        code.getBoundingClientRect().top - before.getBoundingClientRect().bottom
      ).toBeGreaterThanOrEqual(16)
    }
  )
})
