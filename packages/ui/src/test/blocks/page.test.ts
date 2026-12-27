import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import PageBlog from '../../../blocks/page/page-blog/page-blog.vue'
import { sampleBlogPage } from '../../../blocks/page/page-blog/sample'
import PageContact from '../../../blocks/page/page-contact/page-contact.vue'
import { sampleContactPage } from '../../../blocks/page/page-contact/sample'
import PageHome from '../../../blocks/page/page-home/page-home.vue'
import { sampleHomePage } from '../../../blocks/page/page-home/sample'
import PagePricing from '../../../blocks/page/page-pricing/page-pricing.vue'
import { samplePricingPage } from '../../../blocks/page/page-pricing/sample'
import PageProduct from '../../../blocks/page/page-product/page-product.vue'
import { sampleProductPage } from '../../../blocks/page/page-product/sample'
import { expectNoA11yViolations } from '../axe'

afterEach(() => cleanup())

const pages = [
  ['page/page-home', PageHome, 'hero-section', sampleHomePage],
  ['page/page-pricing', PagePricing, 'pricing-plans-section', samplePricingPage],
  ['page/page-product', PageProduct, 'capability-grid-section', sampleProductPage],
  ['page/page-blog', PageBlog, 'article-index-section', sampleBlogPage],
  ['page/page-contact', PageContact, 'hero-form-section', sampleContactPage]
] as const

describe('page blocks', () => {
  it.each(pages)(
    '%s renders the page JSON it is given with one top-level heading',
    async (id, Page, section, sample) => {
      const view = render(Page, { props: { page: sample } })
      expect(view.container.querySelector(`[data-block="${id}"]`)).not.toBeNull()
      await vi.waitFor(
        () => expect(view.container.querySelector(`[data-testid="${section}"]`)).not.toBeNull(),
        { timeout: 10000 }
      )
      expect(view.getAllByRole('heading', { level: 1 })).toHaveLength(1)
      view.unmount()
    }
  )

  it.each(pages)('%s with no page is empty', async (id, Page) => {
    const view = render(Page)
    expect(view.container.querySelector(`[data-block="${id}"]`)).not.toBeNull()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(view.container.textContent?.trim()).toBe('')
    view.unmount()
  })

  it('renders only the sections of the page passed in', async () => {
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
    const view = render(PageContact, { props: { page: sampleContactPage } })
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
    const view = render(PageContact, { props: { page: sampleContactPage } })
    await vi.waitFor(
      () =>
        expect(view.container.querySelector('[data-testid="hero-form-section"]')).not.toBeNull(),
      { timeout: 10000 }
    )
    await expectNoA11yViolations(view.container)
    view.unmount()
  })
})
