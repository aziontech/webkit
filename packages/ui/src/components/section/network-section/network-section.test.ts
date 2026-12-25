import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

import BenefitsExample from '../../../../examples/network-section/benefits.vue'
import ColumnsExample from '../../../../examples/network-section/columns.vue'
import DefaultExample from '../../../../examples/network-section/default.vue'
import GlobeExample from '../../../../examples/network-section/globe.vue'
import StatsExample from '../../../../examples/network-section/stats.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { parkPointerForTest } from '../../../test/park-pointer'
import NetworkSection from './network-section.vue'

const TESTID = 'network-section'
const EYEBROW = 'Region: Earth.'
const TITLE = 'One distributed infrastructure without the complexity of managing it'
const LEAD = 'Built around your users. Distributed around your data.'

const claims = [
  '100+ data centers',
  '100+ Tbps network capacity',
  '30 ms median latency',
  '99.99% uptime SLA'
]

const outcomes = [
  {
    logo: '/logos/dafiti.svg',
    logoAlt: 'Dafiti',
    logoTreatment: 'monochrome' as const,
    text: '86% faster load times, with a 45% cost reduction in data transfer.',
    highlights: ['86% faster load times', '45% cost reduction']
  },
  {
    logo: '/logos/renner.svg',
    logoAlt: 'Renner',
    logoTreatment: 'color' as const,
    text: '67% saved on data transfer, even during massive traffic spikes.',
    highlights: ['67% saved']
  },
  {
    logo: '/logos/fourbank.svg',
    logoAlt: 'Fourbank',
    text: 'DDoS mitigated on applications and APIs, with a programmable security layer.'
  }
]

const benefits = [
  {
    icon: 'az az-globe',
    title: 'Global resilience beyond anycast',
    description: 'Traffic is steered around failures faster than BGP can reconverge.'
  },
  {
    icon: 'az az-stopwatch',
    title: 'Low latency everywhere',
    description: 'Compute, AI, databases and security run close to your users.'
  },
  {
    icon: 'az az-move-vertical',
    title: 'Zero-ops autoscaling and failover',
    description: 'Absorbs any traffic spike with no cold starts and no capacity planning.'
  }
]

const band = (props: Record<string, unknown> = {}) =>
  render(NetworkSection, {
    props: {
      eyebrow: EYEBROW,
      title: TITLE,
      claimsEyebrow: LEAD,
      claims,
      outcomes,
      benefits,
      ...props
    }
  })

describe('NetworkSection', () => {
  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(NetworkSection, {
      props: { title: TITLE },
      attrs: { 'data-testid': 'network-band' }
    })

    expect(getByTestId('network-band')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it.each(['outcomes', 'benefits', 'stats', 'globe'] as const)(
    'mirrors variant=%s on data-variant',
    (variant) => {
      const { getByTestId } = band({ variant })

      expect(getByTestId(TESTID).getAttribute('data-variant')).toBe(variant)
    }
  )

  it('names the section after its title', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID).getAttribute('aria-label')).toBe(TITLE)
  })

  it('renders only the section when the title is empty', () => {
    const { getByTestId, queryAllByRole, queryByText } = band({ title: '' })

    const root = getByTestId(TESTID)
    expect(root).toBeInTheDocument()
    expect(root.hasAttribute('aria-label')).toBe(false)
    expect(root.children).toHaveLength(0)
    expect(queryAllByRole('heading')).toHaveLength(0)
    expect(queryByText(LEAD)).toBeNull()
  })

  it('renders the title as the h2 of the band', () => {
    const { getByRole } = band()

    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
  })

  it('renders the claims eyebrow', () => {
    const { getByText } = band()

    expect(getByText(LEAD)).toBeInTheDocument()
  })

  it('caps the claims eyebrow at the claims measure, so it wraps before the map', () => {
    const { getByTestId } = band()

    expect(getByTestId('network-section__claims-eyebrow').classList).toContain(
      'max-w-(--container-sm)'
    )
  })

  it('renders one list item per claim, in order', () => {
    const { getAllByRole } = band()

    expect(getAllByRole('listitem').map((item) => item.textContent?.trim())).toEqual(claims)
  })

  it('renders one mark per outcome with its alt and treatment on the outcomes floor', () => {
    const { container, getAllByRole } = band({ variant: 'outcomes' })

    const marks = getAllByRole('img')
    expect(marks.map((mark) => mark.getAttribute('alt'))).toEqual(
      outcomes.map((outcome) => outcome.logoAlt)
    )
    expect(marks.map((mark) => mark.getAttribute('data-treatment'))).toEqual([
      'monochrome',
      'color',
      'color'
    ])
    expect(
      Array.from(container.querySelectorAll('blockquote')).map((quote) => quote.textContent?.trim())
    ).toEqual(outcomes.map((outcome) => outcome.text))
  })

  it('renders one h3 per benefit, in order, and no mark on the benefits floor', () => {
    const { getAllByRole, queryAllByRole } = band({ variant: 'benefits' })

    expect(
      getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent?.trim())
    ).toEqual(benefits.map((benefit) => benefit.title))
    expect(queryAllByRole('img')).toHaveLength(0)
  })

  it.each([
    [1, '2'],
    [2, '2'],
    [3, '3'],
    [4, '4'],
    [5, '4']
  ])('sets the outcomes floor columns from %i outcomes to %s', (count, columns) => {
    const { container } = band({
      variant: 'outcomes',
      outcomes: Array.from({ length: count }, (_, index) => ({
        ...outcomes[0],
        logoAlt: `Client ${index}`
      }))
    })

    expect(container.querySelector('[data-columns]')?.getAttribute('data-columns')).toBe(columns)
  })

  it.each([
    [3, '3'],
    [4, '2'],
    [6, '3']
  ])('balances %i benefits on up to three columns, %s per row', (count, perRow) => {
    const { container } = band({
      variant: 'benefits',
      benefits: Array.from({ length: count }, (_, index) => ({
        ...benefits[0],
        title: `Benefit ${index}`
      }))
    })

    const floor = container.querySelector<HTMLElement>('[data-columns]')
    expect(floor?.getAttribute('data-layout')).toBe('balanced')
    expect(floor?.style.getPropertyValue('--card-grid-columns-lg')).toBe(perRow)
  })

  it('renders a benefit without an icon as a topic with its h3', () => {
    const plain = benefits.map(({ title, description }) => ({ title, description }))
    const { getAllByRole, getByText } = band({ variant: 'benefits', benefits: plain })

    expect(
      getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent?.trim())
    ).toEqual(plain.map((benefit) => benefit.title))
    expect(getByText(plain[0]!.description)).toBeInTheDocument()
  })

  it('renders one figure per stat on the stats floor', () => {
    const stats = [
      { value: '100', suffix: '+', label: 'Data centers' },
      { value: '30', suffix: 'ms', label: 'Median latency' },
      { value: '100', suffix: '+ Tbps', label: 'Network capacity' },
      { value: '100', suffix: '%', label: 'Availability' }
    ]
    const { container, getByTestId } = band({ variant: 'stats', stats })

    expect(getByTestId('stats')).toBeInTheDocument()
    const figures = Array.from(container.querySelectorAll('figure'))
    expect(figures).toHaveLength(stats.length)
    figures.forEach((figure, index) => expect(figure).toMatchTextContent(stats[index]!.label))
    expect(container.querySelectorAll('blockquote')).toHaveLength(0)
  })

  it('renders no stats floor without stats', () => {
    const { queryByTestId } = band({ variant: 'stats', stats: [] })

    expect(queryByTestId('stats')).toBeNull()
  })

  it('marks a claim that sits out the narrow band, and keeps string claims on it', () => {
    const { getAllByRole } = band({
      claims: ['100+ data centers', { label: '99.99% uptime SLA', mobile: false }]
    })

    const items = getAllByRole('listitem')
    expect(items.map((item) => item.textContent?.trim())).toEqual([
      '100+ data centers',
      '99.99% uptime SLA'
    ])
    expect(items[0]?.hasAttribute('data-mobile')).toBe(false)
    expect(items[1]).toHaveAttribute('data-mobile', 'hidden')
  })

  it('sets the anchor as the band id, and no id without one', () => {
    const { getByTestId, unmount } = band({ anchor: 'network' })

    expect(getByTestId(TESTID)).toHaveAttribute('id', 'network')
    unmount()

    expect(band().getByTestId(TESTID).hasAttribute('id')).toBe(false)
  })

  it('renders an outcome without a logo as its quote alone', () => {
    const { container, queryAllByRole } = band({
      variant: 'outcomes',
      outcomes: [
        { text: '7x faster pages', highlights: ['7x'] },
        { text: '90% lower cloud costs', highlights: ['90%'] }
      ]
    })

    expect(queryAllByRole('img')).toHaveLength(0)
    expect(container.querySelectorAll('blockquote')).toHaveLength(2)
  })

  it('renders the band without a floor when outcomes is empty', () => {
    const { container, getByRole, queryAllByRole } = band({ variant: 'outcomes', outcomes: [] })

    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
    expect(queryAllByRole('img')).toHaveLength(0)
    expect(container.querySelectorAll('blockquote')).toHaveLength(0)
  })

  it('parks the wide map at the inline end, fading toward the copy, in both directions', async () => {
    const ltr = band()
    const wide = () =>
      document.querySelector('[data-testid="network-map"][data-fade]:not([data-fade="none"])')
    expect(wide()).toHaveAttribute('data-fade', 'left')
    ltr.unmount()

    render({
      render: () =>
        h('div', { dir: 'rtl' }, [
          h(NetworkSection, { title: TITLE, claimsEyebrow: LEAD, claims, outcomes })
        ])
    })
    await waitFor(() => expect(wide()).toHaveAttribute('data-fade', 'right'))
  })

  it('has no a11y violations on the outcomes floor', async () => {
    const { container } = band({ variant: 'outcomes' })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations on the benefits floor', async () => {
    const { container } = band({ variant: 'benefits' })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations on the stats floor', async () => {
    const { container } = band({
      variant: 'stats',
      stats: [
        { value: '100', suffix: '+', label: 'Data centers' },
        { value: '30', suffix: 'ms', label: 'Median latency' }
      ]
    })

    await expectNoA11yViolations(container)
  })
  describe('globe layout', () => {
    beforeEach(parkPointerForTest)

    const STAGE = 'network-section-globe-stage'
    const DESCRIPTION = 'Compute, AI, data and security run on 100+ data centers worldwide.'

    const globe = async (props: Record<string, unknown> = {}) => {
      const view = band({ variant: 'globe', description: DESCRIPTION, outcomes: [], ...props })
      await vi.waitFor(() => expect(view.getByTestId(STAGE)).toBeInTheDocument())
      return view
    }

    const card = (view: ReturnType<typeof render>) => view.getByTestId(`${STAGE}__card`)

    it('renders the title as the h2 with the description under it, and no claims', async () => {
      const view = await globe()

      expect(view.getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
      expect(view.getByText(DESCRIPTION)).toBeInTheDocument()
      expect(view.queryByText(LEAD)).toBeNull()
      expect(view.queryAllByRole('listitem').map((item) => item.textContent)).not.toContain(
        claims[0]
      )
    })

    it('renders every benefit once as an h3 for assistive technology', async () => {
      const view = await globe()

      expect(
        view.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent?.trim())
      ).toEqual(benefits.map((benefit) => benefit.title))
    })

    it('shows the first benefit card at the first spot, hidden from assistive technology', async () => {
      const view = await globe()

      expect(card(view).getAttribute('data-spot')).toBe('0')
      expect(card(view).textContent).toContain(benefits[0]!.title)
      expect(card(view).closest('[aria-hidden="true"]')).not.toBeNull()
    })

    it('advances to the next benefit and spot every autoplayInterval', async () => {
      const view = await globe({ autoplayInterval: 60 })

      await vi.waitFor(() => expect(card(view).getAttribute('data-spot')).toBe('1'), {
        timeout: 5000
      })
      expect(card(view).textContent).toContain(benefits[1]!.title)
    })

    it('keeps a single benefit in place', async () => {
      const view = await globe({ benefits: benefits.slice(0, 1), autoplayInterval: 40 })

      await new Promise((resolve) => setTimeout(resolve, 200))
      expect(card(view).getAttribute('data-spot')).toBe('0')
    })

    it('holds the card while the pointer is over the stage', async () => {
      const view = await globe({ autoplayInterval: 80 })

      await fireEvent.pointerEnter(view.getByTestId(STAGE))
      await new Promise((resolve) => setTimeout(resolve, 300))
      expect(card(view).getAttribute('data-spot')).toBe('0')
    })

    it('brings the globe in once the stage is on screen', async () => {
      const view = await globe()

      await vi.waitFor(() =>
        expect(view.getByTestId(`${STAGE}__globe`).hasAttribute('data-in-view')).toBe(true)
      )
      expect(view.getByTestId(`${STAGE}__globe`).querySelector('canvas')).toBeInTheDocument()
    })

    it('renders the globe alone without benefits', async () => {
      const view = await globe({ benefits: [] })

      expect(view.queryByTestId(`${STAGE}__card`)).toBeNull()
      expect(view.getByTestId(`${STAGE}__globe`)).toBeInTheDocument()
    })

    it('holds and resumes the rotation from the pause control', async () => {
      const view = await globe({ autoplayInterval: 80 })
      const stage = view.getByTestId(STAGE)

      await vi.waitFor(() => expect(stage.hasAttribute('data-autoplay')).toBe(true), {
        timeout: 5000
      })
      const pause = view.getByRole('button', { name: 'Pause rotation' })
      await fireEvent.click(pause)

      expect(stage.hasAttribute('data-paused')).toBe(true)
      expect(view.getByRole('button', { name: 'Resume rotation' })).toBe(pause)
      const spot = card(view).getAttribute('data-spot')
      await new Promise((resolve) => setTimeout(resolve, 300))
      expect(card(view).getAttribute('data-spot')).toBe(spot)

      await fireEvent.click(pause)
      expect(stage.hasAttribute('data-paused')).toBe(false)
    })

    it('reaches the pause control with Tab and toggles it with Enter and Space', async () => {
      const view = await globe()
      const stage = view.getByTestId(STAGE)
      await vi.waitFor(() => expect(stage.hasAttribute('data-autoplay')).toBe(true), {
        timeout: 5000
      })

      await userEvent.tab()
      const pause = view.getByRole('button', { name: 'Pause rotation' })
      expect(document.activeElement).toBe(pause)

      await userEvent.keyboard('{Enter}')
      expect(stage.hasAttribute('data-paused')).toBe(true)

      await userEvent.keyboard(' ')
      expect(stage.hasAttribute('data-paused')).toBe(false)
    })

    it('renders no pause control for a single benefit', async () => {
      const view = await globe({ benefits: benefits.slice(0, 1) })

      expect(view.queryByRole('button')).toBeNull()
    })

    it('has no a11y violations', async () => {
      const view = await globe()

      await expectNoA11yViolations(view.container)
    })

    describe('with outcomes', () => {
      it('keeps the benefits in the cards and closes the band with the client quotes', async () => {
        const view = await globe({ outcomes })

        expect(card(view).textContent).toContain(benefits[0]!.title)
        const grid = view.getByTestId('network-section-quote-grid')
        expect(view.getByTestId(STAGE).contains(grid)).toBe(false)
        expect(
          Array.from(grid.querySelectorAll('blockquote')).map((quote) => quote.textContent?.trim())
        ).toEqual(outcomes.map((outcome) => outcome.text))
        expect(grid.querySelector('img[alt="Dafiti"]')?.getAttribute('data-treatment')).toBe(
          'monochrome'
        )
      })

      it('sets one column per client quote', async () => {
        const view = await globe({ outcomes })

        expect(view.getByTestId('network-section-quote-grid').getAttribute('data-columns')).toBe(
          String(outcomes.length)
        )
      })

      it('draws no quote floor without outcomes', async () => {
        const view = await globe()

        expect(view.queryByTestId('network-section-quote-grid')).toBeNull()
      })

      it('has no a11y violations', async () => {
        const view = await globe({ outcomes })

        await expectNoA11yViolations(view.container)
      })
    })
  })

  describe('examples', () => {
    it.each([
      ['default', DefaultExample, 'outcomes'],
      ['benefits', BenefitsExample, 'benefits'],
      ['stats', StatsExample, 'stats'],
      ['globe', GlobeExample, 'globe']
    ] as const)('renders the %s example with variant=%s', (_name, example, variant) => {
      const { getByTestId } = render(example)

      expect(getByTestId(TESTID).getAttribute('data-variant')).toBe(variant)
    })

    it('keeps one claim off the narrow band and sets the anchor in the stats example', () => {
      const { getByTestId, getByText } = render(StatsExample)

      expect(getByTestId(TESTID)).toHaveAttribute('id', 'network-figures')
      expect(getByText('99.99% uptime SLA').closest('li')).toHaveAttribute('data-mobile', 'hidden')
    })

    it('renders two to four outcome floors and two benefit floors in the columns example', () => {
      const { getAllByTestId } = render(ColumnsExample)

      const variants = getAllByTestId(TESTID).map((band) => band.getAttribute('data-variant'))
      expect(variants).toEqual(['outcomes', 'outcomes', 'outcomes', 'benefits', 'benefits'])
    })
  })
})
