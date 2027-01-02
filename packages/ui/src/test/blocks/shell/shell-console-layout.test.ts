import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import DetailPage from '../../../../blocks/shell/shell-console/variants/detail-page.vue'

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const textStart = (el: Element) => {
  const range = document.createRange()
  range.selectNodeContents(el)
  return Math.round(range.getBoundingClientRect().left)
}

describe('shell/shell-console detail page', () => {
  it.each([1280, 768])('starts the title on the column the body follows (%i)', async (width) => {
    await page.viewport(width, 900)
    const view = render(DetailPage)
    for (let i = 0; i < 4; i += 1) await frame()
    const title = view.getByRole('heading', { level: 1, name: 'azion-site' })
    const body = view
      .getByText('The page body: detail/detail-resource')
      .closest('[data-slot="card"]')!
    expect(Math.abs(textStart(title) - body.getBoundingClientRect().left)).toBeLessThanOrEqual(1)
  })
})
