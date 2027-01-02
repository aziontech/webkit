import '../../reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import RevocationListsNoMatch from '../../../../blocks/view/view-revocation-lists/variants/no-match.vue'
import RuleListPreview from '../../../../blocks/view/view-rule-list/variants/preview.vue'

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  await page.viewport(1280, 900)
})

const cut = (el: Element) => el.scrollWidth > el.clientWidth
const cutParts = (root: Element) =>
  [root, ...root.querySelectorAll('*')].filter(
    (el) => getComputedStyle(el).textOverflow === 'ellipsis' && cut(el)
  )

describe('view-rule-list layout', () => {
  it('fits the Move header on a phone', async () => {
    await page.viewport(390, 844)
    const view = render(RuleListPreview)
    const headers = await waitFor(() => {
      const found = [...view.container.querySelectorAll('th')].filter(
        (cell) => cell.textContent?.trim() === 'Move'
      )
      expect(found).toHaveLength(2)
      return found
    })
    for (const header of headers) expect(cutParts(header)).toEqual([])
  })

  it('keeps a description at the start edge and cuts its end in right-to-left', async () => {
    document.documentElement.dir = 'rtl'
    await page.viewport(1280, 900)
    const view = render(RuleListPreview)
    const description = await waitFor(() =>
      view.getByText('Sends the www host to the apex domain.')
    )
    expect(getComputedStyle(description).direction).toBe('ltr')
    const cell = description.closest('td')!
    const padding = parseFloat(getComputedStyle(cell).paddingRight)
    const gap = cell.getBoundingClientRect().right - description.getBoundingClientRect().right
    expect(Math.abs(gap - padding)).toBeLessThanOrEqual(12)
  })
})

describe('view-revocation-lists layout', () => {
  it('centres the no-match state in the card', async () => {
    const host = document.createElement('div')
    host.className = 'flex h-[56rem] flex-col'
    document.body.append(host)
    render(RevocationListsNoMatch, {
      container: host,
      global: { stubs: { transition: false } }
    })
    const title = await waitFor(() => {
      const found = [...host.querySelectorAll<HTMLElement>('h2, h3, h4, p')].find(
        (el) => el.textContent?.trim() === 'No matching revocation lists'
      )
      expect(found).toBeTruthy()
      return found!
    })
    const root = host.querySelector<HTMLElement>('[data-slot="config-provider"]')!
    const box = root.getBoundingClientRect()
    expect(box.height).toBeGreaterThan(400)
    expect(title.getBoundingClientRect().top - box.top).toBeGreaterThan(box.height / 3)
    host.remove()
  })
})
