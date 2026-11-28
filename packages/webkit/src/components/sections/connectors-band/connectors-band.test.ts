import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cdp } from 'vitest/browser'

import { expectNoA11yViolations } from '../../../test/axe'
import ConnectorsBand from './connectors-band.vue'

const TESTID = 'sections-connectors-band'
const TITLE = 'Azion where your customers already buy cloud'

const mark = (label: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><title>${label}</title></svg>`
  )}`

const marks = [
  { key: 'azure', alt: 'Microsoft Azure', src: mark('azure'), width: '46%' },
  {
    key: 'aws',
    alt: 'Amazon Web Services',
    src: mark('aws'),
    darkSrc: mark('aws-dark'),
    width: '58%'
  },
  { key: 'gcp', alt: 'Google Cloud', src: mark('gcp'), width: '52%' }
]

const primaryAction = {
  label: 'Become a partner',
  href: '#apply',
  trailing: true,
  target: '_blank' as const
}

const band = (props: Record<string, unknown> = {}) =>
  render(ConnectorsBand, {
    props: {
      anchor: 'marketplaces',
      eyebrow: 'Azion on cloud marketplaces',
      title: TITLE,
      description: 'Your customers can buy the Azion Platform through their cloud marketplace.',
      primaryAction,
      marks,
      ...props
    }
  })

const emulateMotion = (value: 'reduce' | 'no-preference' | '') =>
  cdp().send('Emulation.setEmulatedMedia', {
    features: value ? [{ name: 'prefers-reduced-motion', value }] : []
  })

describe('ConnectorsBand', () => {
  afterEach(async () => {
    await emulateMotion('')
  })

  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(ConnectorsBand, {
      props: { title: TITLE, marks },
      attrs: { 'data-testid': 'marketplaces-band' }
    })

    expect(getByTestId('marketplaces-band')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('names the section by its title and sets the anchor as its id', () => {
    const { getByRole } = band()

    const section = getByRole('region', { name: TITLE })
    expect(section.tagName).toBe('SECTION')
    expect(section).toHaveAttribute('id', 'marketplaces')
  })

  it('renders the title as the h2', () => {
    const { getByRole } = band()

    expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
  })

  it('renders one named image per mark, in order', () => {
    const { getAllByRole } = band()

    expect(getAllByRole('img').map((image) => image.getAttribute('alt'))).toEqual(
      marks.map((entry) => entry.alt)
    )
  })

  it('renders a second, hidden image for a mark with darkSrc', () => {
    const { getByTestId } = band()

    const dark = Array.from(getByTestId(TESTID).querySelectorAll('img')).filter(
      (image) => image.getAttribute('src') === marks[1].darkSrc
    )
    expect(dark).toHaveLength(1)
    expect(dark[0]).toHaveAttribute('aria-hidden', 'true')
    expect(dark[0]).toHaveAttribute('alt', '')
  })

  it('renders the action as a link with its href and target', () => {
    const { getByRole } = band()

    const link = getByRole('link', { name: primaryAction.label })
    expect(link).toHaveAttribute('href', primaryAction.href)
    expect(link).toHaveAttribute('target', primaryAction.target)
  })

  it('renders no action without primaryAction', () => {
    const { queryByRole } = band({ primaryAction: undefined })

    expect(queryByRole('link')).toBeNull()
  })

  it('renders no action when primaryAction has no href', () => {
    const { queryByRole } = band({ primaryAction: { label: 'Become a partner', href: '' } })

    expect(queryByRole('link')).toBeNull()
  })

  it('renders nothing inside the section when marks is empty', () => {
    const { getByTestId, queryByRole, queryAllByRole } = band({ marks: [] })

    expect(getByTestId(TESTID)).toBeEmptyDOMElement()
    expect(queryByRole('heading', { level: 2 })).toBeNull()
    expect(queryAllByRole('img')).toHaveLength(0)
  })

  it('draws the connectors with their motion when motion is allowed', async () => {
    await emulateMotion('no-preference')
    const { getByTestId } = band()
    const root = getByTestId(TESTID)

    await vi.waitFor(() => {
      expect(root.querySelectorAll('svg g').length).toBe(marks.length)
      expect(root.querySelectorAll('svg animate').length).toBeGreaterThan(0)
    })
  })

  it('draws the connectors without motion under reduced motion', async () => {
    await emulateMotion('reduce')
    const { getByTestId } = band()
    const root = getByTestId(TESTID)

    await vi.waitFor(() => {
      expect(root.querySelectorAll('svg g').length).toBe(marks.length)
    })
    expect(root.querySelectorAll('svg animate')).toHaveLength(0)
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with an empty band', async () => {
    const { container } = band({ marks: [] })

    await expectNoA11yViolations(container)
  })
})
