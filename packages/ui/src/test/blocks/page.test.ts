import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import PageBlog from '../../../blocks/page/page-blog/page-blog.vue'
import PageContact from '../../../blocks/page/page-contact/page-contact.vue'
import PageHome from '../../../blocks/page/page-home/page-home.vue'
import PagePricing from '../../../blocks/page/page-pricing/page-pricing.vue'
import PageProduct from '../../../blocks/page/page-product/page-product.vue'
import { expectNoA11yViolations } from '../axe'

afterEach(() => cleanup())

const pages = [
  ['page/page-home', PageHome, 'hero-section'],
  ['page/page-pricing', PagePricing, 'pricing-plans-section'],
  ['page/page-product', PageProduct, 'capability-grid-section'],
  ['page/page-blog', PageBlog, 'article-index-section'],
  ['page/page-contact', PageContact, 'hero-form-section']
] as const

describe('page blocks', () => {
  it.each(pages)(
    '%s renders its sample page JSON with one top-level heading',
    async (id, Page, section) => {
      const view = render(Page)
      expect(view.container.querySelector(`[data-block="${id}"]`)).not.toBeNull()
      await vi.waitFor(
        () => expect(view.container.querySelector(`[data-testid="${section}"]`)).not.toBeNull(),
        { timeout: 10000 }
      )
      expect(view.getAllByRole('heading', { level: 1 })).toHaveLength(1)
      view.unmount()
    }
  )

  it('a page passed in replaces the sample', async () => {
    const view = render(PageHome, {
      props: {
        page: {
          hero: [{ _id: 'hero-section', props: { title: 'Build on Acme', description: '' } }],
          sections: []
        }
      }
    })
    expect(
      (await view.findByRole('heading', { level: 1 }, { timeout: 10000 })).textContent
    ).toContain('Build on Acme')
    expect(view.container.querySelector('[data-testid="capability-grid-section"]')).toBeNull()
    view.unmount()
  })

  it('contact: the page hands the send outcome to the form entry', async () => {
    const view = render(PageContact)
    const form = () => view.container.querySelector('[data-testid="hero-form-section"]')!
    await vi.waitFor(() => expect(form()).not.toBeNull(), { timeout: 10000 })
    expect(form().hasAttribute('data-loading')).toBe(false)
    await view.rerender({ loading: true })
    expect(form().hasAttribute('data-loading')).toBe(true)
    await view.rerender({ loading: false, failed: true })
    expect(form().hasAttribute('data-failed')).toBe(true)
    await view.rerender({ failed: false, submitted: true })
    expect(form().hasAttribute('data-submitted')).toBe(true)
    view.unmount()
  })

  it('contact: has no axe violations', async () => {
    const view = render(PageContact)
    await vi.waitFor(
      () =>
        expect(view.container.querySelector('[data-testid="hero-form-section"]')).not.toBeNull(),
      { timeout: 10000 }
    )
    await expectNoA11yViolations(view.container)
    view.unmount()
  })
})
