import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import Plan from '../../../../blocks/account/account-onboarding-form/variants/plan.vue'
import Profile from '../../../../blocks/account/account-onboarding-form/variants/profile.vue'

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

const tops = async (variant: typeof Plan) => {
  const view = render(variant)
  await settle()
  const card = view.container.querySelector<HTMLElement>('[data-slot="card"]')!
  const preview = card.parentElement!.nextElementSibling as HTMLElement | null
  const result = {
    card: Math.round(card.getBoundingClientRect().top),
    preview: preview ? Math.round(preview.getBoundingClientRect().top) : null
  }
  cleanup()
  return result
}

describe('account/account-onboarding-form layout', () => {
  it('keeps the step card at the same top on every step, level with the preview', async () => {
    await page.viewport(1280, 900)
    const profile = await tops(Profile)
    const plan = await tops(Plan)
    expect(plan.card).toBe(profile.card)
    expect(profile.preview).not.toBeNull()
    expect(Math.abs(profile.preview! - profile.card)).toBeLessThanOrEqual(1)
  })

  it('centres the text of a plan card and keeps its price inside the card', async () => {
    await page.viewport(1280, 900)
    const view = render(Plan)
    await settle()
    const cards = [
      ...view.container.querySelectorAll<HTMLElement>('[data-slot="radio-group-item"]')
    ]
    expect(cards.length).toBeGreaterThan(0)
    for (const card of cards) {
      const box = card.getBoundingClientRect()
      const [text, price] = [...card.querySelector('[data-testid$="__label"]')!.children].map(
        (part) => part.getBoundingClientRect()
      )
      expect(Math.abs(text!.top - box.top - (box.bottom - text!.bottom))).toBeLessThanOrEqual(1)
      expect(price!.right).toBeLessThan(box.right)
      expect(price!.left).toBeGreaterThanOrEqual(text!.left)
    }
  })
})
