import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import { sampleGroups, sampleSavedKeys } from '../../../../blocks/settings/settings-api-key/sample'
import SettingsApiKey from '../../../../blocks/settings/settings-api-key/settings-api-key.vue'
import {
  sampleNow,
  sampleResponses
} from '../../../../blocks/settings/settings-canned-responses/sample'
import SettingsCannedResponses from '../../../../blocks/settings/settings-canned-responses/settings-canned-responses.vue'
import SettingsForm from '../../../../blocks/settings/settings-form/settings-form.vue'
import SavePerCard from '../../../../blocks/settings/settings-form/variants/save-per-card.vue'
import SavePerGroup from '../../../../blocks/settings/settings-form/variants/save-per-group.vue'

afterEach(async () => {
  cleanup()
  document.documentElement.removeAttribute('dir')
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

describe('settings blocks on a phone', () => {
  it('moves the key details of each row under its description, inside the row', async () => {
    await page.viewport(390, 900)
    const view = render(SettingsApiKey, {
      props: { groups: sampleGroups, savedKeys: sampleSavedKeys }
    })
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

  it('gives the description of a rejected key the same width as the other rows', async () => {
    await page.viewport(390, 900)
    const view = render(SettingsApiKey, {
      props: { groups: sampleGroups, savedKeys: sampleSavedKeys }
    })
    await settle()
    const width = (provider: string) =>
      view.container
        .querySelector(`[data-provider="${provider}"] [data-slot="item-content"]`)!
        .getBoundingClientRect().width
    expect(width('anthropic')).toBeCloseTo(width('openai'), 0)
    const shown = view
      .getAllByRole('button', { name: 'Replace key for Anthropic' })
      .filter((button) => button.getBoundingClientRect().width > 0)
    expect(shown).toHaveLength(1)
  })

  it('lays every canned response summary out the same way', async () => {
    await page.viewport(390, 900)
    const view = render(SettingsCannedResponses, {
      props: { responses: sampleResponses, now: sampleNow }
    })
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

describe('settings blocks on a wide page', () => {
  it('starts every canned response title on the edge of its column in right-to-left', async () => {
    await page.viewport(1280, 900)
    document.documentElement.setAttribute('dir', 'rtl')
    const view = render(SettingsCannedResponses, {
      props: { responses: sampleResponses, now: sampleNow }
    })
    await settle()
    const texts = Array.from(
      view.container.querySelectorAll<HTMLElement>('td span[dir="auto"]')
    ).filter((el) => el.classList.contains('truncate'))
    expect(texts.length).toBeGreaterThan(4)
    for (const el of texts) {
      const range = document.createRange()
      range.selectNodeContents(el)
      const edge = el.parentElement!.getBoundingClientRect().right
      const start = Math.min(range.getBoundingClientRect().right, el.getBoundingClientRect().right)
      expect(Math.abs(edge - start), el.textContent ?? '').toBeLessThanOrEqual(2)
    }
  })

  it.each([
    ['SaveAll', SettingsForm, 3],
    ['SavePerGroup', SavePerGroup, 2],
    ['SavePerCard', SavePerCard, 2]
  ])('stacks the sections of %s at the section step', async (_name, Block, count) => {
    await page.viewport(1280, 900)
    const view = render(Block)
    await settle()
    const cards = Array.from(view.container.querySelectorAll<HTMLElement>('[data-slot="card"]'))
    expect(cards).toHaveLength(count)
    const sections = cards.map((card) => card.parentElement!.closest<HTMLElement>('section, form')!)
    const step = parseFloat(getComputedStyle(sections[0].parentElement!).rowGap)
    expect(step).toBe(48)
    for (let i = 1; i < sections.length; i += 1)
      expect(
        sections[i].getBoundingClientRect().top - sections[i - 1].getBoundingClientRect().bottom
      ).toBeCloseTo(step, 0)
  })
})
