import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import Default from '../../../../examples/third-party-logo/default.vue'
import Knockout from '../../../../examples/third-party-logo/knockout.vue'
import LightArtwork from '../../../../examples/third-party-logo/light-artwork.vue'
import Monochrome from '../../../../examples/third-party-logo/monochrome.vue'
import Sizes from '../../../../examples/third-party-logo/sizes.vue'
import TextInk from '../../../../examples/third-party-logo/text-ink.vue'
import Wordmark from '../../../../examples/third-party-logo/wordmark.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import ThirdPartyLogo from './third-party-logo.vue'

afterEach(() => cleanup())

const DARK = 'https://example.com/acme-dark.svg'
const LIGHT = 'https://example.com/acme-light.svg'

const root = (): HTMLElement =>
  document.body.querySelector<HTMLElement>('[data-testid="third-party-logo"]')!

describe('ThirdPartyLogo', () => {
  it('renders the derived test id and lets the consumer override it', () => {
    render(ThirdPartyLogo, { props: { name: 'Acme Inc.', src: DARK } })
    expect(root()).not.toBeNull()
    cleanup()
    const view = render(ThirdPartyLogo, {
      props: { name: 'Acme Inc.', src: DARK },
      attrs: { 'data-testid': 'acme' }
    })
    expect(view.getByTestId('acme')).toHaveAttribute('data-route', 'single')
  })

  it('renders both files of a light/dark pair and announces the mark once', () => {
    const view = render(ThirdPartyLogo, {
      props: { name: 'Acme Inc.', src: DARK, srcLight: LIGHT }
    })
    const mark = view.getByRole('img', { name: 'Acme Inc.' })
    expect(mark).toHaveAttribute('data-route', 'pair')
    expect(mark).toHaveAttribute('data-variant', 'color')
    const files = mark.querySelectorAll('img')
    expect(files).toHaveLength(2)
    expect(mark.querySelector('[data-theme-file="dark"]')).toHaveAttribute('src', DARK)
    expect(mark.querySelector('[data-theme-file="light"]')).toHaveAttribute('src', LIGHT)
    files.forEach((file) => {
      expect(file).toHaveAttribute('alt', '')
      expect(file).toHaveAttribute('aria-hidden', 'true')
    })
  })

  it.each(['color', 'light', 'dark'] as const)(
    'carries the %s artwork on a single file',
    (artwork) => {
      const view = render(ThirdPartyLogo, { props: { name: 'Acme Inc.', src: DARK, artwork } })
      const mark = view.getByRole('img', { name: 'Acme Inc.' })
      expect(mark).toHaveAttribute('data-route', 'single')
      expect(mark).toHaveAttribute('data-artwork', artwork)
      expect(mark.querySelector('img')).toHaveAttribute('data-artwork', artwork)
    }
  )

  it.each(['monochrome', 'knockout'] as const)(
    'draws one file for the %s ink, even with a pair',
    (variant) => {
      const view = render(ThirdPartyLogo, {
        props: { name: 'Acme Inc.', src: DARK, srcLight: LIGHT, variant: variant }
      })
      const mark = view.getByRole('img', { name: 'Acme Inc.' })
      expect(mark).toHaveAttribute('data-route', 'single')
      expect(mark).toHaveAttribute('data-variant', variant)
      const files = mark.querySelectorAll('img')
      expect(files).toHaveLength(1)
      expect(files[0]).toHaveAttribute('src', DARK)
      expect(files[0]).toHaveAttribute('data-ink', variant)
    }
  )

  it('paints the current ink through a mask of the file', () => {
    const view = render(ThirdPartyLogo, {
      props: { name: 'Acme Inc.', srcLight: LIGHT, variant: 'current' }
    })
    const mark = view.getByRole('img', { name: 'Acme Inc.' })
    const layer = mark.querySelector<HTMLElement>('[data-ink-layer]')!
    expect(layer).toHaveAttribute('aria-hidden', 'true')
    expect(layer.style.getPropertyValue('--third-party-logo-mask')).toContain(LIGHT)
    expect(mark.querySelector('img')).toHaveAttribute('src', LIGHT)
  })

  it('draws the name as a wordmark when there is no file', () => {
    const view = render(ThirdPartyLogo, { props: { name: 'Acme Inc.' } })
    const mark = view.getByRole('img', { name: 'Acme Inc.' })
    expect(mark).toHaveAttribute('data-route', 'wordmark')
    expect(mark.querySelector('img')).toBeNull()
    const word = mark.querySelector('span')!
    expect(word).toMatchTextContent('Acme Inc.')
    expect(word).toHaveAttribute('dir', 'auto')
  })

  it('takes its accessible name from ariaLabel when set', () => {
    const view = render(ThirdPartyLogo, {
      props: { name: 'Acme', ariaLabel: 'Acme Inc. logo', src: DARK }
    })
    expect(view.getByRole('img', { name: 'Acme Inc. logo' })).toBeInTheDocument()
  })

  it('hides a decorative mark from assistive technology', () => {
    const view = render(ThirdPartyLogo, {
      props: { name: 'Acme Inc.', src: DARK, decorative: true }
    })
    expect(view.queryByRole('img')).toBeNull()
    expect(root()).toHaveAttribute('aria-hidden', 'true')
    expect(root()).not.toHaveAttribute('aria-label')
  })

  it('mirrors size on the root and defaults it to medium', () => {
    render(ThirdPartyLogo, { props: { name: 'Acme Inc.', src: DARK } })
    expect(root()).toHaveAttribute('data-size', 'medium')
    cleanup()
    render(ThirdPartyLogo, { props: { name: 'Acme Inc.', src: DARK, size: 'small' } })
    expect(root()).toHaveAttribute('data-size', 'small')
    cleanup()
    render(ThirdPartyLogo, { props: { name: 'Acme Inc.', size: 'large' } })
    expect(root()).toHaveAttribute('data-size', 'large')
    expect(root()).toHaveAttribute('data-route', 'wordmark')
  })

  it('marks the root sized only when the caller sets a height', () => {
    render(ThirdPartyLogo, { props: { name: 'Acme Inc.', src: DARK } })
    expect(root()).not.toHaveAttribute('data-sized')
    cleanup()
    render(ThirdPartyLogo, {
      props: { name: 'Acme Inc.', src: DARK },
      attrs: { class: 'max-w-40 md:h-10' }
    })
    expect(root()).toHaveAttribute('data-sized')
    cleanup()
    render(ThirdPartyLogo, { props: { name: 'Acme Inc.', src: DARK }, attrs: { class: 'max-h-8' } })
    expect(root()).not.toHaveAttribute('data-sized')
  })

  it.each([
    ['Default', Default],
    ['Sizes', Sizes],
    ['Monochrome', Monochrome],
    ['TextInk', TextInk],
    ['Knockout', Knockout],
    ['LightArtwork', LightArtwork],
    ['Wordmark', Wordmark]
  ])('has no a11y violations in the %s example', async (_name, example) => {
    const { container } = render(example)
    await expectNoA11yViolations(container)
  })

  it.each([
    ['Default', Default, 'color', 'pair'],
    ['Monochrome', Monochrome, 'monochrome', 'single'],
    ['TextInk', TextInk, 'current', 'single'],
    ['Knockout', Knockout, 'knockout', 'single']
  ])('draws the %s example in the %s ink', (_, example, variant, route) => {
    render(example)
    const marks = document.body.querySelectorAll('[data-testid="third-party-logo"]')
    expect(marks).toHaveLength(1)
    expect(marks[0]).toHaveAttribute('data-variant', variant)
    expect(marks[0]).toHaveAttribute('data-route', route)
  })

  it('draws one light file in color ink in the LightArtwork example', () => {
    render(LightArtwork)
    expect(root()).toHaveAttribute('data-variant', 'color')
    expect(root()).toHaveAttribute('data-route', 'single')
    expect(root()).toHaveAttribute('data-artwork', 'light')
  })

  it('draws the name in type in the Wordmark example', () => {
    const view = render(Wordmark)
    expect(view.getByRole('img', { name: 'Acme Inc.' })).toHaveAttribute('data-route', 'wordmark')
  })

  it('renders the whole scale, small to large, on both marks in the Sizes example', () => {
    render(Sizes)
    const marks = [
      ...document.body.querySelectorAll<HTMLElement>('[data-testid="third-party-logo"]')
    ]
    expect(marks.map((mark) => mark.dataset.size)).toEqual([
      'small',
      'small',
      'medium',
      'medium',
      'large',
      'large'
    ])
  })
})
