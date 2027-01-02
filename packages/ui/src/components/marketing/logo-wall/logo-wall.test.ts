import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Default from '../../../../examples/logo-wall/default.vue'
import Rectangle from '../../../../examples/logo-wall/rectangle.vue'
import Unlinked from '../../../../examples/logo-wall/unlinked.vue'
import Wall from '../../../../examples/logo-wall/wall.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import LogoWall from './logo-wall.vue'

const TESTID = 'logo-wall'

const items = [
  { src: '/logos/northwind.svg', alt: 'Northwind' },
  { src: '/logos/contoso.svg', alt: 'Contoso', href: '/customers/contoso' },
  { src: '/logos/fabrikam.svg', alt: 'Fabrikam', shape: 'compact' as const }
]

describe('LogoWall', () => {
  it('renders the wall under the default testid', () => {
    const { getByTestId } = render(LogoWall, { props: { items } })

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(LogoWall, {
      props: { items },
      attrs: { 'data-testid': 'customer-proof' }
    })

    expect(getByTestId('customer-proof')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('swaps a mark for its dark-theme file when srcDark is set, so a full-colour mark stays legible on a dark cell', () => {
    document.documentElement.dataset.theme = 'dark'
    try {
      const { container } = render(LogoWall, {
        props: {
          items: [
            { src: '/logos/purple.svg', srcDark: '/logos/purple-reversed.svg', alt: 'Purple' }
          ]
        }
      })
      const light = container.querySelector<HTMLImageElement>('img[data-theme-file="light"]')
      const dark = container.querySelector<HTMLImageElement>('img[data-theme-file="dark"]')

      expect(light?.getAttribute('src')).toBe('/logos/purple.svg')
      expect(dark?.getAttribute('src')).toBe('/logos/purple-reversed.svg')
      expect(light?.className).toContain('dark:hidden')
      expect(dark?.className).toContain('dark:block')
    } finally {
      delete document.documentElement.dataset.theme
    }
  })

  it('renders one image per mark when no dark file is set', () => {
    const { container } = render(LogoWall, { props: { items } })

    expect(container.querySelectorAll('img')).toHaveLength(items.length)
    expect(container.querySelector('[data-theme-file]')).toBeNull()
  })

  it('renders one list item per mark', () => {
    const { getByRole, getAllByRole } = render(LogoWall, { props: { items } })

    expect(getByRole('list')).toBeInTheDocument()
    expect(getAllByRole('listitem')).toHaveLength(items.length)
  })

  it('sets a compact mark apart from the wide default through data-shape', () => {
    const { getByAltText } = render(LogoWall, { props: { items } })

    expect(getByAltText('Fabrikam')).toHaveAttribute('data-shape', 'compact')
    expect(getByAltText('Northwind')).toHaveAttribute('data-shape', 'wide')
  })

  it('renders every mark as an image carrying its src and alt', () => {
    const { getByAltText, container } = render(LogoWall, { props: { items } })

    expect(container.querySelectorAll('img')).toHaveLength(items.length)

    for (const item of items) {
      expect(getByAltText(item.alt)).toHaveAttribute('src', item.src)
    }
  })

  it('wraps a mark that carries an href in an anchor to that destination', () => {
    const { getByAltText } = render(LogoWall, { props: { items } })
    const anchor = getByAltText('Contoso').closest('a')

    expect(anchor).not.toBeNull()
    expect(anchor).toHaveAttribute('href', '/customers/contoso')
  })

  it('gives a linked cell the shared linked-cell fill on keyboard focus and the inset ring', () => {
    const { getByAltText } = render(LogoWall, { props: { items } })
    const anchor = getByAltText('Contoso').closest('a')!

    expect(anchor.classList.contains('focus-visible:before:opacity-100')).toBe(true)
    expect(anchor.classList.contains('focus-ring-inset')).toBe(true)
  })

  it('names a linked cell with the link label and the company', () => {
    const { getByRole } = render(LogoWall, { props: { items } })

    expect(getByRole('link', { name: 'Read story, Contoso' })).toHaveAttribute(
      'href',
      '/customers/contoso'
    )
  })

  it('shows touch readers a persistent, decorative link cue on each linked cell only', () => {
    const { getAllByTestId, getByRole } = render(LogoWall, { props: { items } })

    const cues = getAllByTestId('logo-wall__link-cue')
    expect(cues).toHaveLength(1)
    expect(getByRole('link', { name: 'Read story, Contoso' }).contains(cues[0] ?? null)).toBe(true)
    expect(cues[0]).toHaveAttribute('aria-hidden', 'true')
    expect(cues[0]?.classList.contains('pointer-coarse:block')).toBe(true)
  })

  it('runs three columns on phones so a wall of six or twelve stays short', () => {
    const { getByRole } = render(LogoWall, { props: { items } })

    expect(getByRole('list').classList.contains('max-sm:grid-cols-3!')).toBe(true)
  })

  it('uses a consumer linkLabel for the revealed words and the link name', () => {
    const { getByRole, getByText } = render(LogoWall, {
      props: { items, linkLabel: 'Ver caso' }
    })

    expect(getByRole('link', { name: 'Ver caso, Contoso' })).toBeInTheDocument()
    expect(getByText('Ver caso').closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('emits item-click with the event first and the matched item second', async () => {
    const { getByRole, emitted } = render(LogoWall, { props: { items } })
    const link = getByRole('link', { name: 'Read story, Contoso' })
    link.addEventListener('click', (event) => event.preventDefault())

    await fireEvent.click(link)

    const calls = emitted('item-click') as [MouseEvent, (typeof items)[number]][]
    expect(calls).toHaveLength(1)
    expect(calls[0][0]).toBeInstanceOf(MouseEvent)
    expect(calls[0][1]).toEqual(items[1])
  })

  it('renders no anchor for a mark without an href', () => {
    const { getByAltText, getAllByText, container } = render(LogoWall, { props: { items } })

    expect(getByAltText('Northwind').closest('a')).toBeNull()
    expect(container.querySelectorAll('a')).toHaveLength(1)
    expect(getAllByText('Read story')).toHaveLength(1)
  })

  it('names the group with ariaLabel', () => {
    const { getByTestId, getByRole } = render(LogoWall, {
      props: { items, ariaLabel: 'Customers building on Azion' }
    })

    expect(getByTestId(TESTID)).toHaveAttribute('aria-label', 'Customers building on Azion')
    expect(getByRole('region', { name: 'Customers building on Azion' })).toBeInTheDocument()
  })

  it('carries no aria-label when ariaLabel is unset', () => {
    const { getByTestId } = render(LogoWall, { props: { items } })

    expect(getByTestId(TESTID)).not.toHaveAttribute('aria-label')
  })

  it('renders no list when items is empty', () => {
    const { getByTestId, container } = render(LogoWall, { props: { items: [] } })

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(container.querySelector('[role="list"]')).toBeNull()
  })

  it('renders no list when items is omitted', () => {
    const { container } = render(LogoWall)

    expect(container.querySelector('[role="list"]')).toBeNull()
  })

  it('forwards a consumer class onto the root', () => {
    const { getByTestId } = render(LogoWall, {
      props: { items },
      attrs: { class: 'max-w-(--container-4xl)' }
    })

    const root = getByTestId(TESTID)
    expect(root.tagName).toBe('SECTION')
    expect(root.className).toContain('max-w-(--container-4xl)')
  })

  it('renders the mark slot in place of the image built from the item', () => {
    const { container, queryByAltText, getByAltText } = render(LogoWall, {
      props: { items },
      slots: { mark: '<img src="/registry/mark.svg" :alt="params.item.alt + \' mark\'" />' }
    })

    expect(container.querySelectorAll('img')).toHaveLength(items.length)
    expect(queryByAltText('Northwind')).toBeNull()
    expect(getByAltText('Northwind mark')).toHaveAttribute('src', '/registry/mark.svg')
  })

  it('keeps a slotted mark inside the anchor when the item carries an href', () => {
    const { getByAltText } = render(LogoWall, {
      props: { items },
      slots: { mark: '<img src="/registry/mark.svg" :alt="params.item.alt + \' mark\'" />' }
    })

    expect(getByAltText('Contoso mark').closest('a')).toHaveAttribute('href', '/customers/contoso')
  })

  it('marks the wall square by default through data-variant', () => {
    const { getByTestId } = render(LogoWall, { props: { items } })

    expect(getByTestId(TESTID)).toHaveAttribute('data-variant', 'square')
  })

  it('marks a rectangle wall through data-variant', () => {
    const { getByTestId } = render(LogoWall, { props: { items, variant: 'rectangle' } })

    expect(getByTestId(TESTID)).toHaveAttribute('data-variant', 'rectangle')
  })

  it('carries no data-aside when the aside slot is empty', () => {
    const { getByTestId } = render(LogoWall, { props: { items } })

    expect(getByTestId(TESTID)).not.toHaveAttribute('data-aside')
  })

  it('marks the band with data-aside and renders the slot beside the wall', () => {
    const { getByTestId, getByText } = render(LogoWall, {
      props: { items },
      slots: { aside: '<blockquote>Azion transformed our operations.</blockquote>' }
    })

    const root = getByTestId(TESTID)
    expect(root).toHaveAttribute('data-aside', 'true')
    expect(getByText('Azion transformed our operations.')).toBeInTheDocument()
    expect(root.querySelector('[role="list"]')).not.toBeNull()
  })

  it('frames the aside with a mark in every corner and a seam beside the wall', () => {
    const { getByText } = render(LogoWall, {
      props: { items },
      slots: { aside: '<blockquote>Azion transformed our operations.</blockquote>' }
    })

    const panel = getByText('Azion transformed our operations.').closest('[data-marks]')
    expect(panel).toHaveAttribute('data-marks', 'top-start top-end bottom-start bottom-end')
    expect(panel).toHaveAttribute('data-seam', 'true')
  })

  it('draws no seam on an aside that stands alone', () => {
    const { getByText } = render(LogoWall, {
      props: { items: [] },
      slots: { aside: '<blockquote>One customer still speaks.</blockquote>' }
    })

    const panel = getByText('One customer still speaks.').closest('[data-marks]')
    expect(panel).toHaveAttribute('data-marks', 'top-start top-end bottom-start bottom-end')
    expect(panel).not.toHaveAttribute('data-seam')
  })

  it('renders the aside even when there are no marks to show', () => {
    const { getByTestId, getByText } = render(LogoWall, {
      props: { items: [] },
      slots: { aside: '<blockquote>One customer still speaks.</blockquote>' }
    })

    expect(getByTestId(TESTID).querySelector('[role="list"]')).toBeNull()
    expect(getByText('One customer still speaks.')).toBeInTheDocument()
  })

  it('has no a11y violations with a full wall', async () => {
    const { container } = render(LogoWall, {
      props: { items, ariaLabel: 'Customers building on Azion' }
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with the aside filled', async () => {
    const { container } = render(LogoWall, {
      props: { items, ariaLabel: 'Customers building on Azion' },
      slots: {
        aside:
          '<figure><blockquote>Azion transformed our operations.</blockquote><figcaption>Mateus Leonardi, CTO at Contoso</figcaption></figure>'
      }
    })

    await expectNoA11yViolations(container)
  })

  describe('examples', () => {
    it.each([
      ['Default', Default, 'square', 6],
      ['Rectangle', Rectangle, 'rectangle', 9]
    ])('sets the %s example in its own cell shape beside a quote', (_, example, variant, marks) => {
      const { getByTestId, getAllByRole } = render(example)
      const root = getByTestId(TESTID)

      expect(root).toHaveAttribute('data-variant', variant)
      expect(root).toHaveAttribute('data-aside', 'true')
      expect(getAllByRole('listitem')).toHaveLength(marks)
    })

    it('renders no link in the Unlinked example', () => {
      const { container, getAllByRole } = render(Unlinked)

      expect(getAllByRole('listitem')).toHaveLength(6)
      expect(container.querySelector('a')).toBeNull()
    })

    it('spans the full width with twelve marks and no aside in the Wall example', () => {
      const { getByTestId, getAllByRole } = render(Wall)

      expect(getByTestId(TESTID)).not.toHaveAttribute('data-aside')
      expect(getAllByRole('listitem')).toHaveLength(12)
    })
  })

  it.each(['javascript:alert(1)', '//example.org'])(
    'renders the unsafe href %s as an unlinked cell',
    async (href) => {
      const { container, getByAltText, emitted } = render(LogoWall, {
        props: { items: [{ src: '/logos/acme.svg', alt: 'Acme', href }] }
      })

      expect(container.querySelector('a')).toBeNull()
      await fireEvent.click(getByAltText('Acme'))
      expect(emitted('item-click')).toBeUndefined()
    }
  )
})
