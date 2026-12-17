import userEvent from '@testing-library/user-event'
import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Default from '../../../../examples/connectors-section/default.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import ConnectorsSection from './connectors-section.vue'
import { sideConnectors, splitHalves, stackConnectors, tilePlace } from './lib/connector-routes'

const TESTID = 'connectors-section'
const TITLE = 'Azion where your customers already buy cloud'
const LOGO = 'https://example.com/logo.svg'

const marks = [
  { name: 'Microsoft Azure', logo: LOGO },
  { name: 'Amazon Web Services', logo: LOGO, logoLight: 'https://example.com/logo-light.svg' },
  { name: 'Google Cloud', logo: LOGO }
]

const band = (props: Record<string, unknown> = {}) =>
  render(ConnectorsSection, {
    props: {
      eyebrow: 'Azion on cloud marketplaces',
      title: TITLE,
      description: 'Your customers can buy the Azion Platform where they already buy cloud.',
      marks,
      ...props
    }
  })

describe('ConnectorsSection', () => {
  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(getByTestId(TESTID)).toHaveAttribute('data-slot', 'connectors-section')
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(ConnectorsSection, {
      props: { title: TITLE, marks },
      attrs: { 'data-testid': 'partners-connectors' }
    })

    expect(getByTestId('partners-connectors')).toBeInTheDocument()
    expect(getByTestId('partners-connectors__region')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('sets the anchor as the band id, and no id without one', () => {
    const { getByTestId, unmount } = band({ anchor: 'cloud-marketplaces' })

    expect(getByTestId(TESTID)).toHaveAttribute('id', 'cloud-marketplaces')
    unmount()
    expect(band().getByTestId(TESTID)).not.toHaveAttribute('id')
  })

  it('names the band by its title and renders the statement as the h2', () => {
    const { getByRole } = band()

    expect(getByRole('region', { name: TITLE })).toBeInTheDocument()
    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
  })

  it('renders one tile per mark, in order, each named by its mark', () => {
    const { getAllByTestId, getByRole } = band()

    const tiles = getAllByTestId(`${TESTID}__tile`)
    expect(tiles).toHaveLength(marks.length)
    marks.forEach((mark, index) => {
      expect(tiles[index]).toContainElement(getByRole('img', { name: mark.name }))
    })
  })

  it('renders the action as a link only with a label and a link', () => {
    const { getByRole, unmount } = band({
      primaryAction: { label: 'Become a partner', href: '/partners', trailing: true }
    })

    expect(getByRole('link', { name: 'Become a partner' })).toHaveAttribute('href', '/partners')
    unmount()

    const { queryByRole } = band({ primaryAction: { label: 'Nowhere', href: '' } })
    expect(queryByRole('link')).toBeNull()
  })

  it('reaches the action with Tab and follows it with Enter', async () => {
    const user = userEvent.setup()
    const { getByRole } = band({
      primaryAction: { label: 'Become a partner', href: '/partners', trailing: true }
    })
    const link = getByRole('link', { name: 'Become a partner' })
    let followed = 0
    link.addEventListener('click', () => (followed += 1))

    await user.tab()
    expect(link).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(followed).toBe(1)
  })

  it('renders nothing but the root when marks is empty, header included', () => {
    const { getByTestId, queryByRole, queryByTestId } = band({ marks: [] })

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryByRole('heading')).toBeNull()
    expect(queryByTestId(`${TESTID}__region`)).toBeNull()
  })

  it('draws one connector per mark once the layout is measured', async () => {
    const { container } = band()

    await waitFor(() =>
      expect(container.querySelectorAll('[data-slot="connectors-section-connector"]')).toHaveLength(
        marks.length
      )
    )
  })

  it('mirrors the layout on the region', () => {
    const { getByTestId } = band()

    expect(['side', 'stack']).toContain(
      getByTestId(`${TESTID}__region`).getAttribute('data-layout')
    )
  })

  it('hides the connectors from assistive technology', () => {
    const { getByTestId } = band()

    expect(getByTestId(`${TESTID}__connectors`)).toHaveAttribute('aria-hidden', 'true')
  })

  it('splits the marks into an opening half and a closing half', () => {
    expect(splitHalves([1, 2, 3])).toEqual([[1, 2], [3]])
    expect(splitHalves([1, 2, 3, 4])).toEqual([
      [1, 2],
      [3, 4]
    ])
  })

  it('places a lone tile in the middle and mirrors the closing side', () => {
    expect(tilePlace(1, 0, false)).toEqual({ inset: 10, top: 50 })
    expect(tilePlace(1, 0, true)).toEqual({ inset: 90, top: 50 })
    expect(tilePlace(3, 1, false)).toEqual({ inset: 5, top: 50 })
  })

  it('routes a side connector from the tile edge facing the statement into its edge', () => {
    const geometry = {
      width: 1000,
      height: 400,
      hub: { left: 200, right: 800, top: 100, bottom: 300 },
      tiles: [
        { left: 68, right: 132, top: 168, bottom: 232 },
        { left: 868, right: 932, top: 168, bottom: 232 }
      ]
    }

    const [opening, closing] = sideConnectors(geometry, ['a', 'b'], 'id')
    expect(opening.line.startsWith('M 132 200')).toBe(true)
    expect(opening.line.endsWith('H 200')).toBe(true)
    expect(closing.line.startsWith('M 868 200')).toBe(true)
    expect(closing.line.endsWith('H 800')).toBe(true)
  })

  it('raises a stacked connector from the tile top into the statement bottom', () => {
    const geometry = {
      width: 400,
      height: 600,
      hub: { left: 0, right: 400, top: 0, bottom: 300 },
      tiles: [{ left: 172, right: 228, top: 400, bottom: 456 }]
    }

    const [connector] = stackConnectors(geometry, ['a'], 'id')
    expect(connector.line).toBe('M 200 400 V 300')
  })

  it('returns no connectors until every tile is measured', () => {
    const geometry = {
      width: 400,
      height: 600,
      hub: { left: 0, right: 400, top: 0, bottom: 300 },
      tiles: []
    }

    expect(stackConnectors(geometry, ['a'], 'id')).toEqual([])
    expect(sideConnectors(geometry, ['a'], 'id')).toEqual([])
  })

  it('renders the default example', () => {
    const { getByRole } = render(Default)

    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = band({
      primaryAction: { label: 'Become a partner', href: '/partners', trailing: true }
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with an empty band', async () => {
    const { container } = band({ marks: [] })

    await expectNoA11yViolations(container)
  })
})
