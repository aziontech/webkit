import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import { expectNoA11yViolations } from '../../../test/axe'
import PlanComparisonSection from './plan-comparison-section.vue'

const TESTID = 'plan-comparison-section'

const plans = [
  { id: 'hobby', name: 'Hobby', action: { label: 'Start for free', href: '/signup?plan=hobby' } },
  {
    id: 'pro',
    name: 'Pro',
    highlighted: true,
    action: { label: 'Start with Pro', href: '/signup?plan=pro' }
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    action: { label: 'Talk to sales', href: '/contact' }
  }
]

const sections = [
  {
    eyebrow: 'Build',
    title: 'Applications',
    description: 'Build, run and scale applications globally.',
    rows: [
      { label: 'Applications', group: true, values: ['', '', ''] },
      { label: 'Rules Engine', hint: 'Conditional rules.', values: ['✓', true, '✓'] },
      { label: 'Rules per application', values: ['10 included', '20 included', 'Custom'] },
      { label: 'AI Inference', tag: 'Preview', values: ['—', '—', 'Custom'] }
    ]
  },
  {
    eyebrow: 'Azion Platform',
    title: 'Compliance',
    rows: [{ label: 'SOC 2 Type 2', group: true, values: ['—', '—', true] }]
  }
]

const band = (props: Record<string, unknown> = {}) =>
  render(PlanComparisonSection, {
    props: {
      anchor: 'comparison',
      caption: 'Feature comparison across the plans.',
      columnLabel: 'Features',
      pickerAriaLabel: 'Plan being compared',
      includedLabel: 'Included',
      excludedLabel: 'Not included',
      plans,
      sections,
      primaryAction: { label: 'See on-demand pricing', href: '/docs/pricing' },
      ...props
    }
  })

const isBandHead = (row: HTMLElement) =>
  sections.some(({ eyebrow }) => row.textContent?.includes(eyebrow))

const planHeads = (container: Element) =>
  Array.from(container.querySelectorAll('thead th[scope="col"]')).slice(1) as HTMLElement[]

afterEach(() => {
  document.body.querySelectorAll('[data-testid="select-content"]').forEach((el) => el.remove())
})

const visibleText = (cell: HTMLElement) => {
  const copy = cell.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[hidden], [aria-hidden="true"]').forEach((node) => node.remove())
  return (copy.textContent ?? '').replace(/\s+/g, ' ').trim()
}

describe('PlanComparisonSection', () => {
  it('renders the band under the default testid with its anchor', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID).id).toBe('comparison')
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(PlanComparisonSection, {
      props: { plans, sections },
      attrs: { 'data-testid': 'pricing-plan-comparison' }
    })

    expect(getByTestId('pricing-plan-comparison')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('names the table by its caption', () => {
    const { getByRole } = band()

    expect(getByRole('table', { name: 'Feature comparison across the plans.' })).toBeInTheDocument()
  })

  it('renders one column per plan with its action, the highlighted one secondary', () => {
    const { container } = band()

    const heads = planHeads(container)
    expect(heads).toHaveLength(plans.length)
    heads.forEach((head, index) => {
      expect(within(head).getByText(plans[index].name)).toBeInTheDocument()
      expect(within(head).getByRole('link', { name: plans[index].action.label })).toHaveAttribute(
        'href',
        plans[index].action.href
      )
    })
    expect(heads.map((head) => head.hasAttribute('data-highlighted'))).toEqual([false, true, false])
  })

  it('drops a plan without a name', () => {
    const { container } = band({
      plans: [...plans, { id: 'x', name: '', action: plans[0].action }]
    })

    expect(planHeads(container)).toHaveLength(plans.length)
  })

  it('renders one band head per section and one row head per feature', () => {
    const { getAllByRole } = band()

    expect(
      getAllByRole('rowheader')
        .filter((cell) => !isBandHead(cell))
        .map(visibleText)
    ).toEqual([
      'Applications',
      'Rules Engine',
      'Rules per application',
      'AI InferencePreview',
      'SOC 2 Type 2'
    ])
  })

  it('opens each category in its own tbody under one spanning rowgroup head, with no value cells', () => {
    const { container } = band()
    const category = Array.from(container.querySelectorAll('tbody th')).find(
      (cell) =>
        cell.textContent?.trim() === 'Applications' && cell.closest('tr')?.children.length === 1
    ) as HTMLTableCellElement

    expect(category).toBeTruthy()
    expect(category.getAttribute('scope')).toBe('rowgroup')
    expect(category.colSpan).toBe(4)
    expect(category.closest('tr')?.querySelectorAll('td')).toHaveLength(0)
    expect(category.closest('tbody')?.firstElementChild).toBe(category.closest('tr'))
    expect(category.closest('tbody')?.textContent).toContain('Rules per application')
    expect(category.closest('tbody')?.textContent).not.toContain('Build, run and scale')
  })

  it('keeps a group row that carries values as a feature row', () => {
    const { getByRole } = band()
    const row = getByRole('rowheader', { name: 'SOC 2 Type 2' }).closest('tr') as HTMLElement

    expect(row.querySelector('th')?.getAttribute('scope')).toBe('row')
    expect(row.querySelectorAll('td')).toHaveLength(3)
  })

  it('heads every band with a spanning rowgroup cell', () => {
    const { container } = band()
    const bandHeads = Array.from(container.querySelectorAll('tbody th')).filter((cell) =>
      isBandHead(cell as HTMLElement)
    ) as HTMLTableCellElement[]

    expect(bandHeads).toHaveLength(2)
    bandHeads.forEach((cell) => {
      expect(cell.getAttribute('scope')).toBe('rowgroup')
      expect(cell.colSpan).toBe(4)
    })
    expect(container.querySelector('th[scope="colgroup"]')).toBeNull()
  })

  it('ticks true and ✓, dashes —, and shows any other text as written', () => {
    const { getAllByRole } = band()

    const rows = getAllByRole('row').filter(
      (row) => within(row).queryByRole('rowheader') && !isBandHead(row)
    )
    const rules = within(rows[1]).getAllByRole('cell')
    rules.forEach((cell) => expect(within(cell).getByText('Included')).toBeInTheDocument())
    const allowance = within(rows[2]).getAllByRole('cell')
    expect(allowance.map((cell) => cell.textContent?.trim())).toEqual([
      '10 included',
      '20 included',
      'Custom'
    ])
    const inference = within(rows[3]).getAllByRole('cell')
    expect(within(inference[0]).getByText('Not included')).toBeInTheDocument()
  })

  it('renders a Hint and the tag next to a label', async () => {
    const { getByRole, getByText } = band()

    const row = getByRole('rowheader', { name: /Rules Engine/ })
    expect(await within(row).findByTestId('hint')).toBeInTheDocument()
    expect(within(row).getByTestId('hint__trigger').tagName).toBe('BUTTON')
    expect(row.querySelector('.az-circle-info')).not.toBeNull()
    expect(getByText('Preview')).toBeInTheDocument()
  })

  it('opens the hint note from its glyph', async () => {
    const { getByRole } = band()

    const row = getByRole('rowheader', { name: /Rules Engine/ })
    await userEvent.click(await within(row).findByTestId('hint__trigger'))

    await waitFor(() => expect(document.body).toMatchTextContent('Conditional rules.'))
  })

  it('draws included and not-included marks with tooltips of their labels', () => {
    const { getAllByRole } = band()

    const rows = getAllByRole('row').filter(
      (row) => within(row).queryByRole('rowheader') && !isBandHead(row)
    )
    const included = within(rows[1]).getAllByRole('cell')[0]!
    expect(included.querySelector('.az-circle-check')).not.toBeNull()
    expect(included.querySelector('.az-circle-check')!.classList).toContain('text-(--success-mark)')
    expect(within(included).getByTestId('tooltip')).toBeInTheDocument()
    const excluded = within(rows[3]).getAllByRole('cell')[0]!
    expect(excluded.querySelector('.az-circle-minus')).not.toBeNull()
    expect(excluded.querySelector('.az-circle-minus')!.classList).toContain('text-(--text-muted)')
  })

  it('falls back to the locale labels when the cell labels are empty', () => {
    const { getAllByRole } = band({ includedLabel: '', excludedLabel: '' })

    const rows = getAllByRole('row').filter(
      (row) => within(row).queryByRole('rowheader') && !isBandHead(row)
    )
    expect(
      within(within(rows[1]).getAllByRole('cell')[0]!).getByText('Included')
    ).toBeInTheDocument()
    expect(
      within(within(rows[3]).getAllByRole('cell')[0]!).getByText('Not included')
    ).toBeInTheDocument()
  })

  it('narrows the picker by its search field and reports no match', async () => {
    const { getByTestId } = band()

    await fireEvent.click(getByTestId('select-trigger'))
    const search = await waitFor(() => {
      const field = document.body.querySelector<HTMLInputElement>(
        'input[aria-label="Search plan being compared"]'
      )
      expect(field).not.toBeNull()
      return field as HTMLInputElement
    })
    const optionNames = () =>
      Array.from(document.body.querySelectorAll('[data-testid="select-item"]')).map((node) =>
        node.textContent?.trim()
      )

    await fireEvent.update(search, 'ent')
    expect(optionNames()).toEqual(['Enterprise'])

    await fireEvent.update(search, 'zzz')
    expect(optionNames()).toEqual([])
    const state = await waitFor(() => {
      const node = document.body.querySelector('[data-testid="select-content__list-state"]')
      expect(node?.textContent).toContain('No results found.')
      return node as HTMLElement
    })
    expect(state.closest('[role="listbox"]')).toBeNull()
    expect(document.body.querySelector('[role="listbox"] [role="status"]')).toBeNull()
    await expectNoA11yViolations(document.body.querySelector('[data-testid="select-content"]')!)
  })

  it('closes a band with its action, and ignores the removed link key', () => {
    const closed = (key: 'action' | 'link') =>
      band({
        primaryAction: undefined,
        sections: [{ ...sections[0], [key]: { label: 'See rates', href: '/pricing/rates' } }]
      })
    const withAction = closed('action')
    const action = withAction.getByRole('link', { name: /^See rates/ })
    expect(action.textContent).toContain('See rates (opens in a new tab)')
    expect(action).toHaveAttribute('href', '/pricing/rates')
    expect(withAction.container.querySelectorAll('[data-closing]')).toHaveLength(0)
    withAction.unmount()
    const withLink = closed('link')
    expect(withLink.queryByRole('link', { name: /^See rates/ })).toBeNull()
    withLink.unmount()
  })

  it('draws the closing rule on the last row only when no closing link follows it', () => {
    const lastRow = (container: Element) =>
      Array.from(container.querySelectorAll('tbody tr')).at(-1) as HTMLElement

    const { container, unmount } = band({ primaryAction: undefined })
    expect(lastRow(container)).toHaveAttribute('data-closing', 'true')
    expect(container.querySelectorAll('[data-closing]')).toHaveLength(1)
    unmount()

    const withLink = band()
    expect(withLink.container.querySelectorAll('[data-closing]')).toHaveLength(0)
  })

  it('folds every column but the highlighted plan, and switches on a pick', async () => {
    const { container, getByTestId } = band()

    expect(planHeads(container).map((head) => head.hasAttribute('data-folded'))).toEqual([
      true,
      false,
      true
    ])

    await fireEvent.click(getByTestId('select-trigger'))
    const option = Array.from(document.body.querySelectorAll('[data-testid="select-item"]')).find(
      (node) => node.textContent?.trim() === 'Enterprise'
    ) as HTMLElement
    await fireEvent.click(option)

    expect(planHeads(container).map((head) => head.hasAttribute('data-folded'))).toEqual([
      true,
      true,
      false
    ])
  })

  it('names the plan picker', () => {
    const { getByRole } = band()

    expect(getByRole('combobox', { name: 'Plan being compared' })).toBeInTheDocument()
  })

  it('renders the closing link in a new tab, and nothing when it is absent', () => {
    const { getByRole, unmount } = band()

    const link = getByRole('link', { name: /^See on-demand pricing/ })
    expect(link.textContent).toContain('See on-demand pricing (opens in a new tab)')
    expect(link).toHaveAttribute('href', '/docs/pricing')
    expect(link).toHaveAttribute('target', '_blank')
    unmount()

    const { queryByRole } = band({ primaryAction: undefined })
    expect(queryByRole('link', { name: /^See on-demand pricing/ })).toBeNull()
  })

  it('renders only the section when plans is empty', () => {
    const { getByTestId, queryByRole } = band({ plans: [] })

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryByRole('table')).toBeNull()
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })

  describe('plan description and band links', () => {
    it('shows each plan description and closes a band with its link', async () => {
      const { default: BandLinks } =
        await import('../../../../examples/plan-comparison-section/band-links.vue')
      const { getByText, getByRole } = render(BandLinks)
      expect(getByText('For teams in production.')).toBeInTheDocument()
      expect(getByRole('link', { name: /See compute rates/ })).toHaveAttribute(
        'href',
        '/pricing/compute'
      )
      expect(getByRole('link', { name: /See storage rates/ })).toHaveAttribute('target', '_blank')
    })

    it('has no axe violations with band links', async () => {
      const { default: BandLinks } =
        await import('../../../../examples/plan-comparison-section/band-links.vue')
      const { container } = render(BandLinks)
      await expectNoA11yViolations(container)
    })
  })

  describe('support tiers', () => {
    it('lays the support tiers out as plan columns, opening the picker on the highlighted tier', async () => {
      const { default: SupportTiers } =
        await import('../../../../examples/plan-comparison-section/support-tiers.vue')
      const { container, getByText } = render(SupportTiers)
      const heads = Array.from(container.querySelectorAll('thead th[scope="col"]')).slice(1)
      expect(
        heads.map(
          (th) => th.textContent?.match(/Developer|Business|Enterprise|Mission-Critical/)?.[0]
        )
      ).toEqual(['Developer', 'Business', 'Enterprise', 'Mission-Critical'])
      expect(heads.filter((th) => !th.hasAttribute('data-folded'))).toHaveLength(1)
      expect(heads[2]).not.toHaveAttribute('data-folded')
      expect(getByText('Ideal for teams that need support from specialists.')).toBeInTheDocument()
    })

    it('has no axe violations with support tiers', async () => {
      const { default: SupportTiers } =
        await import('../../../../examples/plan-comparison-section/support-tiers.vue')
      const { container } = render(SupportTiers)
      await expectNoA11yViolations(container)
    })
  })
})
