import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import SettingsApiKey from '../../../../blocks/settings/settings-api-key/settings-api-key.vue'
import SettingsCannedResponses from '../../../../blocks/settings/settings-canned-responses/settings-canned-responses.vue'

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

describe('settings blocks on a phone', () => {
  it('moves the key details of each row under its description, inside the row', async () => {
    await page.viewport(390, 900)
    const view = render(SettingsApiKey)
    await settle()
    const rows = Array.from(view.container.querySelectorAll<HTMLElement>('[data-provider]'))
    expect(rows.length).toBeGreaterThan(1)
    for (const row of rows) {
      const box = row.getBoundingClientRect()
      const description = row
        .querySelector('[data-slot="item-description"]')!
        .getBoundingClientRect()
      const details = Array.from(
        row.querySelectorAll<HTMLElement>(
          '[data-slot="item-content"] bdi, [data-slot="item-content"] button'
        )
      ).filter((el) => el.getBoundingClientRect().width > 0)
      expect(details.length).toBeGreaterThan(0)
      for (const detail of details) {
        const rect = detail.getBoundingClientRect()
        expect(rect.top).toBeGreaterThanOrEqual(description.bottom)
        expect(rect.right).toBeLessThanOrEqual(box.right)
      }
    }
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
