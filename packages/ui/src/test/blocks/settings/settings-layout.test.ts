import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import Success from '../../../../blocks/settings/settings-api-key/variants/success.vue'
import SettingsCannedResponses from '../../../../blocks/settings/settings-canned-responses/settings-canned-responses.vue'

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

const buttonNamed = (root: Element, name: string) =>
  Array.from(root.querySelectorAll<HTMLElement>('button')).find(
    (button) => button.textContent?.trim() === name
  )!

describe('settings blocks on a phone', () => {
  it('stacks the API key actions full width with the submit first', async () => {
    await page.viewport(390, 900)
    const view = render(Success)
    await settle()
    const replace = buttonNamed(view.container, 'Replace key').getBoundingClientRect()
    const test = buttonNamed(view.container, 'Test connection').getBoundingClientRect()
    const remove = buttonNamed(view.container, 'Remove key').getBoundingClientRect()
    expect(replace.top).toBeLessThan(test.top)
    expect(test.top).toBeLessThan(remove.top)
    expect(Math.round(replace.width)).toBe(Math.round(test.width))
    expect(Math.round(test.width)).toBe(Math.round(remove.width))
  })

  it('lays every canned response summary out the same way', async () => {
    await page.viewport(390, 900)
    const view = render(SettingsCannedResponses)
    await settle()
    const summaries = Array.from(
      view.container.querySelectorAll<HTMLElement>('[data-slot="narrow-summary"]')
    ).filter((summary) => summary.querySelector('[data-testid="tag"]'))
    expect(summaries.length).toBeGreaterThan(1)
    const heights = new Set(
      summaries.map((summary) => Math.round(summary.getBoundingClientRect().height))
    )
    expect([...heights]).toHaveLength(1)
  })
})
