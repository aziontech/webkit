import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import {
  sampleFigures,
  sampleFooter,
  sampleNavigation
} from '../../../../blocks/shell/shell-site/sample'
import ShellSite from '../../../../blocks/shell/shell-site/shell-site.vue'

afterEach(() => cleanup())

describe('shell/shell-site', () => {
  it('renders the navigation, the footer and the figures it is given around the stand-in page', () => {
    const view = render(ShellSite, {
      props: { navigation: sampleNavigation, footer: sampleFooter, figures: sampleFigures }
    })
    expect(view.getByRole('contentinfo')).toBeTruthy()
    expect(view.container.textContent).toContain(sampleFigures[0]!.label)
    expect(view.getByRole('heading', { name: 'Run serverless code at the edge' })).toBeTruthy()
    expect(view.getAllByRole('link', { name: 'Talk to sales' }).length).toBeGreaterThan(0)
  })

  it('shows no sample navigation, footer or figures when none is passed', () => {
    const view = render(ShellSite)
    expect(view.getByRole('main')).toBeTruthy()
    expect(view.queryByRole('contentinfo')).toBeNull()
    expect(view.container.textContent).not.toContain('Pricing')
    expect(view.container.textContent).not.toContain(sampleFigures[0]!.label)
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
