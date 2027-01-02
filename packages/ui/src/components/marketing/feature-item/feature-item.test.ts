import { render, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { type Component, nextTick, ref } from 'vue'

import Default from '../../../../examples/feature-item/default.vue'
import InGrid from '../../../../examples/feature-item/in-grid.vue'
import Linked from '../../../../examples/feature-item/linked.vue'
import WithoutIcon from '../../../../examples/feature-item/without-icon.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import FeatureItem from './feature-item.vue'

const TESTID = 'feature-item'
const TITLE = 'Consistent global speed'
const DESCRIPTION =
  'Serve content and run web apps across hundreds of locations with median latency under 30 ms.'

describe('FeatureItem', () => {
  it('renders the title under the default testid', () => {
    const { getByTestId, getByText } = render(FeatureItem, { props: { title: TITLE } })

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(getByText(TITLE)).toBeInTheDocument()
  })

  it('lets a consumer-supplied data-testid win', () => {
    const { getByTestId } = render(FeatureItem, {
      props: { title: TITLE },
      attrs: { 'data-testid': 'custom-topic' }
    })

    expect(getByTestId('custom-topic')).toBeInTheDocument()
  })

  it('opens the heading at level 2 by default', () => {
    const { getByRole } = render(FeatureItem, { props: { title: TITLE } })
    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
  })

  it.each([2, 3, 4] as const)('renders the heading at level %i', (headingLevel) => {
    const { getByRole } = render(FeatureItem, { props: { title: TITLE, headingLevel } })
    expect(getByRole('heading', { level: headingLevel, name: TITLE })).toBeInTheDocument()
  })

  it('renders the description from the prop', () => {
    const { getByTestId, getByText } = render(FeatureItem, {
      props: { title: TITLE, description: DESCRIPTION }
    })

    expect(getByText(DESCRIPTION)).toBeInTheDocument()
    expect(getByTestId(TESTID)).toHaveAttribute('data-described', 'true')
  })

  it('lets the default slot replace the description prop', () => {
    const { getByText, queryByText } = render(FeatureItem, {
      props: { title: TITLE, description: DESCRIPTION },
      slots: { default: 'Composed body' }
    })

    expect(getByText('Composed body')).toBeInTheDocument()
    expect(queryByText(DESCRIPTION)).not.toBeInTheDocument()
  })

  it('renders no description region when neither prop nor slot is given', () => {
    const { getByTestId, container } = render(FeatureItem, { props: { title: TITLE } })

    expect(getByTestId(TESTID)).not.toHaveAttribute('data-described')
    expect(container.querySelector('p')).toBeNull()
  })

  it('renders what each example names', () => {
    const only = (example: Component) => within(render(example).container as HTMLElement)

    expect(only(Default).getByTestId(TESTID)).toHaveAttribute('data-icon', 'true')

    const withoutIcon = only(WithoutIcon).getByTestId(TESTID)
    expect(withoutIcon).not.toHaveAttribute('data-icon')
    expect(withoutIcon).not.toHaveAttribute('data-linked')

    const linked = only(Linked).getByTestId(TESTID)
    expect(linked).toHaveAttribute('data-linked')
    expect(linked).toHaveAttribute('href', '/products/cache')

    const cells = only(InGrid).getAllByTestId(TESTID)
    expect(cells).toHaveLength(3)
    cells.forEach((cell) => expect(cell).toHaveAttribute('data-linked'))
  })

  it('renders the glyph as decorative and mirrors it on data-icon', () => {
    const { getByTestId, container } = render(FeatureItem, {
      props: { title: TITLE, icon: 'az az-edge-nodes' }
    })
    const glyph = container.querySelector('i')

    expect(getByTestId(TESTID)).toHaveAttribute('data-icon', 'true')
    expect(glyph).toHaveAttribute('aria-hidden', 'true')
    expect(glyph).toHaveClass('az-edge-nodes')
  })

  it('renders no glyph, and no data-icon, without an icon', () => {
    const { getByTestId, container } = render(FeatureItem, { props: { title: TITLE } })

    expect(getByTestId(TESTID)).not.toHaveAttribute('data-icon')
    expect(container.querySelector('i')).toBeNull()
  })

  it('renders the whole claim as one link when href is set', () => {
    const { getByTestId, getByRole } = render(FeatureItem, {
      props: { title: TITLE, description: DESCRIPTION, href: '/products/cache' }
    })
    const root = getByTestId(TESTID)

    expect(root.tagName).toBe('A')
    expect(root).toHaveAttribute('href', '/products/cache')
    expect(root).toHaveAttribute('data-linked', 'true')
    expect(getByRole('link')).toBe(root)
    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
  })

  it('positions a linked claim itself, so its stretched link never covers the band or page around it', () => {
    const { getByTestId } = render(FeatureItem, {
      props: { title: TITLE, href: '/products/cache' }
    })

    expect(getByTestId(TESTID).classList.contains('data-[linked]:relative')).toBe(true)
  })

  it('caps the description at a readable measure', () => {
    const { getByText } = render(FeatureItem, { props: { title: TITLE, description: DESCRIPTION } })

    expect(getByText(DESCRIPTION).classList.contains('max-w-(--container-2xl)')).toBe(true)
  })

  it('closes a linked headline on a decorative arrow', () => {
    const { container } = render(FeatureItem, { props: { title: TITLE, href: '/products/cache' } })
    const arrow = container.querySelector('.az-arrow-right')

    expect(arrow).not.toBeNull()
    expect(arrow).toHaveAttribute('aria-hidden', 'true')
  })

  it('keeps the up-right arrow for a link that opens in a new tab only', () => {
    const internal = render(FeatureItem, { props: { title: 'Cache', href: '/products/cache' } })
    expect(internal.container.querySelector('.az-arrow-up-right')).toBeNull()
    expect(internal.container.querySelector('.az-arrow-right')).not.toBeNull()
    internal.unmount()

    const external = render(FeatureItem, {
      props: { title: 'Status', href: 'https://example.com/status' },
      attrs: { target: '_blank', rel: 'noopener' }
    })
    expect(external.container.querySelector('.az-arrow-up-right')).not.toBeNull()
    expect(external.container.querySelector('.az-arrow-right')).toBeNull()
  })

  it('names a new-tab link as opening a new tab and defaults its rel', () => {
    const { getByRole } = render(FeatureItem, {
      props: { title: 'Status', href: 'https://example.com/status', description: 'Live health.' },
      attrs: { target: '_blank' }
    })

    const link = getByRole('link', { name: /Status.*\(opens in a new tab\)$/ })
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('keeps a passed rel and adds no new-tab words to a same-tab link', () => {
    const { getByRole } = render(FeatureItem, {
      props: { title: 'Cache', href: '/products/cache' },
      attrs: { rel: 'next' }
    })

    const link = getByRole('link', { name: 'Cache' })
    expect(link).toHaveAttribute('rel', 'next')
    expect(link.textContent).not.toContain('new tab')
  })

  it('renders a div, with no arrow and no data-linked, without an href', () => {
    const { getByTestId, container, queryByRole } = render(FeatureItem, { props: { title: TITLE } })

    expect(getByTestId(TESTID).tagName).toBe('DIV')
    expect(getByTestId(TESTID)).not.toHaveAttribute('data-linked')
    expect(container.querySelector('.az-arrow-right, .az-arrow-up-right')).toBeNull()
    expect(queryByRole('link')).toBeNull()
  })

  it('has no accessibility violations when linked', async () => {
    const { container } = render(FeatureItem, {
      props: {
        title: TITLE,
        description: DESCRIPTION,
        icon: 'az az-edge-nodes',
        href: '/products/cache'
      }
    })
    await expectNoA11yViolations(container)
  })

  it('has no accessibility violations', async () => {
    const { container } = render(FeatureItem, {
      props: { title: TITLE, description: DESCRIPTION, icon: 'az az-edge-nodes' }
    })
    await expectNoA11yViolations(container)
  })

  describe('slot presence', () => {
    it('follows a v-if slot that appears and disappears after mount', async () => {
      const shown = ref(false)
      const { queryByTestId } = render({
        components: { FeatureItem },
        setup: () => ({ shown }),
        template: `<FeatureItem title="Edge"><template v-if="shown" #default><span data-testid="probe">Slotted</span></template></FeatureItem>`
      })
      expect(queryByTestId('feature-item')?.hasAttribute('data-described')).toBe(false)

      shown.value = true
      await nextTick()
      expect(queryByTestId('feature-item')?.hasAttribute('data-described')).toBe(true)
      expect(queryByTestId('probe')).not.toBeNull()

      shown.value = false
      await nextTick()
      expect(queryByTestId('feature-item')?.hasAttribute('data-described')).toBe(false)
      expect(queryByTestId('probe')).toBeNull()
    })
  })
})
