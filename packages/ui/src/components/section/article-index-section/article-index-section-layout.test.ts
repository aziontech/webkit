import '../../../test/reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import ArticleIndexSection from './article-index-section.vue'

const MANY = Array.from({ length: 16 }, (_, index) => `Routing and networking ${index + 1}`)

const strip = (categories: string[]): HTMLElement => {
  const { container } = render(ArticleIndexSection, {
    props: { items: [], categories, allLabel: 'All articles', searchAriaLabel: 'Search articles' }
  })
  const el = container.querySelector<HTMLElement>('[data-slot="article-index-section-categories"]')
  if (!el) throw new Error('no category strip')
  return el
}

const fades = (el: HTMLElement) => {
  const style = getComputedStyle(el)
  return ['start', 'end'].map((edge) =>
    style.getPropertyValue(`--article-index-section-fade-${edge}`).trim()
  )
}

describe('ArticleIndexSection', () => {
  afterEach(async () => {
    document.documentElement.removeAttribute('dir')
    await page.viewport(414, 896)
  })

  it.each(['ltr', 'rtl'])(
    'fades only the edge of the wide category picker that hides segments (%s)',
    async (dir) => {
      document.documentElement.setAttribute('dir', dir)
      await page.viewport(1280, 800)
      const el = strip(MANY)
      expect(el.scrollWidth).toBeGreaterThan(el.clientWidth)
      await waitFor(() => expect(fades(el)[1]).not.toBe('0%'))
      expect(fades(el)[0]).toBe('0%')
      expect(getComputedStyle(el).maskImage).toContain(dir === 'rtl' ? 'to left' : 'to right')

      el.scrollLeft = (dir === 'rtl' ? -1 : 1) * el.scrollWidth
      await waitFor(() => expect(fades(el)[1]).toBe('0%'))
      expect(fades(el)[0]).not.toBe('0%')
    }
  )

  it('draws no fade on a wide category picker that fits', async () => {
    await page.viewport(1280, 800)
    const el = strip(['Developers'])
    await waitFor(() => expect(el.scrollWidth).toBe(el.clientWidth))
    expect(fades(el)).toEqual(['0%', '0%'])
  })
})
