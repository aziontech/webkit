import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import ShellSite from '../../../../blocks/shell/shell-site/shell-site.vue'

afterEach(() => cleanup())

describe('shell/shell-site', () => {
  it('renders the stand-in landing page in the site layout', () => {
    const view = render(ShellSite)
    expect(view.getByRole('heading', { name: 'Run serverless code at the edge' })).toBeTruthy()
    expect(view.getAllByRole('link', { name: 'Talk to sales' }).length).toBeGreaterThan(0)
  })

  it('rewords its stand-in hero through labels', () => {
    const view = render(ShellSite, {
      props: {
        labels: { heroTitle: 'Rode código serverless na borda', talkToSales: 'Fale com vendas' }
      }
    })
    expect(view.getByRole('heading', { name: 'Rode código serverless na borda' })).toBeTruthy()
    expect(view.getAllByRole('link', { name: 'Fale com vendas' }).length).toBeGreaterThan(0)
    expect(view.container.textContent).toContain('Start for free')
  })
})
