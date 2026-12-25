import { render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'

import Default from '../../../../examples/brand/default.vue'
import Extended from '../../../../examples/brand/extended.vue'
import Knockout from '../../../../examples/brand/knockout.vue'
import Monochrome from '../../../../examples/brand/monochrome.vue'
import Reduced from '../../../../examples/brand/reduced.vue'
import Sizes from '../../../../examples/brand/sizes.vue'
import Tagline from '../../../../examples/brand/tagline.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Brand from './brand.vue'

// Each variant maps to a distinct SVG lockup, identifiable by its viewBox.
const KIND_VIEWBOX = {
  default: '0 0 90 18',
  reduced: '0 0 21 18',
  extended: '0 0 90 34',
  tagline: '0 0 333 18'
} as const

const VARIANTS = ['default', 'reduced', 'extended', 'tagline'] as const
const SIZES = ['small', 'medium', 'large'] as const
const TREATMENTS = ['color', 'monochrome', 'knockout'] as const

const drawing = (root: Element) =>
  vi.waitFor(() => {
    const svg = root.querySelector('svg')
    expect(svg).not.toBeNull()
    return svg as SVGSVGElement
  })

describe('Brand', () => {
  // --- render + testid ----------------------------------------------------
  it('renders with the default testid and role="img"', () => {
    const { getByTestId } = render(Brand)

    const root = getByTestId('brand')
    expect(root).toBeInTheDocument()
    expect(root).toHaveAttribute('role', 'img')
  })

  it('drops its role and name and hides from assistive tech when decorative', () => {
    const { getByTestId } = render(Brand, { props: { decorative: true } })
    const root = getByTestId('brand')
    expect(root).not.toHaveAttribute('role')
    expect(root).not.toHaveAttribute('aria-label')
    expect(root).toHaveAttribute('aria-hidden', 'true')
  })

  it('honors a consumer data-testid on the root', () => {
    const { getByTestId } = render(Brand, {
      attrs: { 'data-testid': 'my-brand' }
    })

    expect(getByTestId('my-brand')).toBeInTheDocument()
  })

  // --- variant -> rendered lockup + data-variant --------------------------------
  it.each(VARIANTS)(
    'variant=%s sets data-variant and renders the matching lockup',
    async (variant) => {
      const { getByTestId } = render(Brand, { props: { variant: variant } })

      const root = getByTestId('brand')
      expect(root).toHaveAttribute('data-variant', variant)
      expect(await drawing(root)).toHaveAttribute('viewBox', KIND_VIEWBOX[variant])
    }
  )

  it('defaults to the default lockup when variant is omitted', () => {
    const { getByTestId } = render(Brand)

    const root = getByTestId('brand')
    expect(root).toHaveAttribute('data-variant', 'default')
    expect(root.querySelector('svg')).toHaveAttribute('viewBox', KIND_VIEWBOX.default)
  })

  // --- size -> data-size + preserved aspect ratio -------------------------
  it.each(SIZES)('size=%s sets data-size on the root', (size) => {
    const { getByTestId } = render(Brand, { props: { size } })
    expect(getByTestId('brand')).toHaveAttribute('data-size', size)
  })

  it('defaults to size "medium" when size is omitted', () => {
    expect(render(Brand).getByTestId('brand')).toHaveAttribute('data-size', 'medium')
  })

  // Sizing is applied via width:auto on the SVG, so each lockup keeps its own viewBox
  // aspect ratio at any size (the height utility only scales it; width follows the viewBox).
  it.each(VARIANTS)(
    'keeps the %s lockup viewBox (aspect ratio) intact across sizes',
    async (variant) => {
      for (const size of SIZES) {
        const { container } = render(Brand, { props: { variant: variant, size } })
        expect(await drawing(container)).toHaveAttribute('viewBox', KIND_VIEWBOX[variant])
      }
    }
  )

  // --- accessibility ------------------------------------------------------
  it('labels the logo "Azion" by default and marks the inner SVG presentational', () => {
    const { getByTestId } = render(Brand)

    const root = getByTestId('brand')
    expect(root).toHaveAttribute('aria-label', 'Azion')
    expect(root.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('lets a consumer override the accessible name via aria-label', () => {
    const { getByTestId } = render(Brand, {
      attrs: { 'aria-label': 'Azion home' }
    })

    expect(getByTestId('brand')).toHaveAttribute('aria-label', 'Azion home')
  })

  it.each(VARIANTS)('has no accessibility violations for variant=%s', async (variant) => {
    const { container } = render(Brand, { props: { variant: variant } })
    await drawing(container)
    await expectNoA11yViolations(container)
  })

  // --- composed story fixtures --------------------------------------------
  it('renders the composed Default story fixture (default lockup)', () => {
    const { getByTestId } = render(Default)

    const root = getByTestId('brand')
    expect(root).toHaveAttribute('data-variant', 'default')
    expect(root.querySelector('svg')).toHaveAttribute('viewBox', KIND_VIEWBOX.default)
  })

  it.each([
    ['Reduced', Reduced, 'reduced'],
    ['Extended', Extended, 'extended'],
    ['Tagline', Tagline, 'tagline']
  ] as const)(
    'renders exactly the lockup its name says in the %s example',
    async (_, example, variant) => {
      const roots = render(example).getAllByTestId('brand')
      expect(roots).toHaveLength(1)
      const root = roots[0] as HTMLElement
      expect(root).toHaveAttribute('data-variant', variant)
      expect(root).toHaveAttribute('data-size', 'large')
      expect(await drawing(root)).toHaveAttribute('viewBox', KIND_VIEWBOX[variant])
    }
  )

  it('renders all three sizes in the composed Sizes story fixture', () => {
    const { getAllByTestId } = render(Sizes)

    const roots = getAllByTestId('brand')
    expect(roots).toHaveLength(3)
    expect(roots.map((r) => r.getAttribute('data-size'))).toEqual(['small', 'medium', 'large'])
  })

  // --- treatment -> data-treatment ----------------------------------------
  it('defaults to treatment "color"', () => {
    expect(render(Brand).getByTestId('brand')).toHaveAttribute('data-treatment', 'color')
  })

  it.each(TREATMENTS)('treatment=%s sets data-treatment on the root', (treatment) => {
    const { getByTestId } = render(Brand, { props: { treatment } })
    expect(getByTestId('brand')).toHaveAttribute('data-treatment', treatment)
  })

  it('draws the extended tagline in the surrounding text color, so it reads on white', () => {
    const { container } = render(Brand, { props: { variant: 'extended' } })
    const fills = [...container.querySelectorAll('path')].map((path) => path.getAttribute('fill'))
    expect(fills).toContain('currentColor')
  })

  it('draws the tagline lockup with an orange wordmark and the tagline in the text color', async () => {
    const { container } = render(Brand, { props: { variant: 'tagline' } })
    await drawing(container)
    const fills = [...container.querySelectorAll('path')].map((path) => path.getAttribute('fill'))
    expect(fills.filter((fill) => fill === '#F3652B')).toHaveLength(5)
    expect(fills.filter((fill) => fill === 'currentColor')).toHaveLength(1)
  })

  it('keeps the tagline lockup inside a narrow container', () => {
    const { getByTestId } = render(Brand, { props: { variant: 'tagline', size: 'large' } })
    expect(getByTestId('brand').classList.contains('max-w-full')).toBe(true)
  })

  it.each(TREATMENTS)('has no accessibility violations for treatment=%s', async (treatment) => {
    const { container } = render(Brand, { props: { treatment } })
    await expectNoA11yViolations(container)
  })

  it.each([
    ['Monochrome', Monochrome, 'monochrome'],
    ['Knockout', Knockout, 'knockout']
  ] as const)(
    'renders exactly the treatment its name says in the %s example',
    async (_, example, treatment) => {
      const view = render(example)
      const roots = view.getAllByTestId('brand')
      expect(roots).toHaveLength(1)
      expect(roots[0]).toHaveAttribute('data-treatment', treatment)
      await drawing(view.container)
      await expectNoA11yViolations(view.container)
    }
  )
})
