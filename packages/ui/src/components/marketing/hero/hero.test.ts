import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import BannerBackground from '../../../../examples/hero/banner-background.vue'
import BannerMedia from '../../../../examples/hero/banner-media.vue'
import BannerTop from '../../../../examples/hero/banner-top.vue'
import DefaultExample from '../../../../examples/hero/default.vue'
import Screen from '../../../../examples/hero/screen.vue'
import Sizes from '../../../../examples/hero/sizes.vue'
import TextureDither from '../../../../examples/hero/texture-dither.vue'
import TextureDots from '../../../../examples/hero/texture-dots.vue'
import TextureGrid from '../../../../examples/hero/texture-grid.vue'
import TextureLines from '../../../../examples/hero/texture-lines.vue'
import TexturePixelate from '../../../../examples/hero/texture-pixelate.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Hero from './hero.vue'
import HeroTitle from './hero-title/hero-title.vue'

const TESTID = 'hero'

describe('Hero', () => {
  it.each([
    ['Default', DefaultExample, 'band'],
    ['Screen', Screen, 'screen']
  ] as const)('renders the %s example at the height its name says', (_name, example, variant) => {
    expect(render(example).getByTestId(TESTID)).toHaveAttribute('data-variant', variant)
  })

  it('renders the Sizes example as the whole rhythm scale, medium then large', () => {
    const bands = render(Sizes).getAllByTestId(TESTID)

    expect(bands.map((band) => band.getAttribute('data-size'))).toEqual(['medium', 'large'])
    bands.forEach((band) => expect(band).toHaveAttribute('data-padded'))
  })

  it.each([
    ['TextureDots', TextureDots, 'dots', 'none'],
    ['TextureGrid', TextureGrid, 'grid', 'none'],
    ['TextureLines', TextureLines, 'lines', 'none'],
    ['TextureDither', TextureDither, 'dither', 'bottom'],
    ['TexturePixelate', TexturePixelate, 'pixelate', 'top']
  ] as const)(
    'paints the texture the %s example names, faded before the copy when it is dense',
    (_name, example, texture, fade) => {
      const layer = render(example).getByTestId('texture')

      expect(layer).toHaveAttribute('data-variant', texture)
      expect(layer).toHaveAttribute('data-fade', fade)
    }
  )

  it.each([
    ['BannerBackground', BannerBackground, 'hero-backdrop'],
    ['BannerTop', BannerTop, 'hero-top'],
    ['BannerMedia', BannerMedia, 'hero-media']
  ] as const)(
    'places the scene of the %s example in the slot its name says',
    (_name, example, slot) => {
      const scene = render(example).getByTestId('illustration')

      expect(scene.closest(`[data-slot="${slot}"]`)).not.toBeNull()
    }
  )

  it('keeps the banner scenes out of the accessibility tree', async () => {
    for (const example of [BannerBackground, BannerTop, BannerMedia]) {
      const { container, unmount } = render(example)
      await expectNoA11yViolations(container)
      unmount()
    }
  })

  it('shows what the Alignment and Widths examples name', async () => {
    const alignment = (await import('../../../../examples/hero/alignment.vue?raw')).default
    const widths = (await import('../../../../examples/hero/widths.vue?raw')).default

    const offsets = [...alignment.matchAll(/offset="(\d+)dvh"/g)].map((match) => Number(match[1]))
    expect(offsets).toHaveLength(3)
    offsets.forEach((offset) => expect(offset).toBeLessThanOrEqual(50))
    expect(widths.match(/border-dashed/g)).toHaveLength(3)
  })

  it('fades every side mask of an example toward the copy in both directions', () => {
    const sources = import.meta.glob('../../../../examples/hero/*.vue', {
      query: '?raw',
      import: 'default',
      eager: true
    }) as Record<string, string>
    const sideMasks = Object.values(sources).flatMap((source) =>
      [...source.matchAll(/(?<=["\s])([\w:-]*mask-[lr]-from-[\w%]+)/g)].map((match) => match[1])
    )

    expect(sideMasks.length).toBeGreaterThan(0)
    sideMasks.forEach((mask) => expect(mask).toMatch(/^(ltr|rtl):/))
    expect(sideMasks).toContain('ltr:mask-l-from-50%')
    expect(sideMasks).toContain('rtl:mask-r-from-50%')
  })

  it('teaches a length, never a percentage, for the bottom window in every example and section', () => {
    const sources = {
      ...import.meta.glob('../../../../examples/hero/*.vue', {
        query: '?raw',
        import: 'default',
        eager: true
      }),
      ...import.meta.glob('../../section/**/*.vue', {
        query: '?raw',
        import: 'default',
        eager: true
      })
    } as Record<string, string>

    for (const [file, source] of Object.entries(sources)) {
      expect(source, file).not.toMatch(/bottom-?[hH]eight[=:]\s*["'][^"']*%/)
    }
  })

  it('shortens the floor on phones when the brand strip follows it', () => {
    const { getByTestId } = render(Hero, {
      props: { floorTexture: 'pixelate', marquee: true, marqueeMarks: ['nzn'] }
    })
    const window = getByTestId(TESTID).querySelector(
      '[data-slot="hero-bottom-window"]'
    ) as HTMLElement

    expect(window).toHaveAttribute('data-strip')
    expect(
      window.classList.contains(
        'max-md:data-[floor]:data-[strip]:[height:var(--hero-banner-bottom-height,clamp(4rem,12dvh,8rem))]'
      )
    ).toBe(true)
  })

  it('renders with the default testid and the default band configuration', () => {
    const { getByTestId } = render(Hero)
    const root = getByTestId(TESTID)

    expect(root).toBeInTheDocument()
    expect(root.tagName).toBe('SECTION')
    expect(root).toHaveAttribute('data-slot', 'hero')
    expect(root).toHaveAttribute('data-variant', 'band')
    expect(root).toHaveAttribute('data-width', '7xl')
    expect(root).toHaveAttribute('data-bordered')
    expect(root).toHaveAttribute('data-padded')
    expect(root).toHaveAttribute('data-size', 'medium')
    expect(root).not.toHaveAttribute('data-media')
  })

  it('carries the large rhythm on data-size when size is large', () => {
    const { getByTestId } = render(Hero, { props: { size: 'large' } })
    expect(getByTestId(TESTID)).toHaveAttribute('data-size', 'large')
  })

  it('lets a consumer-supplied data-testid win', () => {
    const { getByTestId } = render(Hero, {
      attrs: { 'data-testid': 'platform-hero' }
    })
    expect(getByTestId('platform-hero')).toBeInTheDocument()
  })

  it.each(['3xl', '4xl', '5xl', '6xl', '7xl', 'site', 'full'] as const)(
    'carries the %s width on data-width',
    (maxWidth) => {
      const { getByTestId } = render(Hero, { props: { maxWidth } })
      expect(getByTestId(TESTID)).toHaveAttribute('data-width', maxWidth)
    }
  )

  it.each(['band', 'screen'] as const)('mirrors the %s variant onto data-variant', (variant) => {
    const { getByTestId } = render(Hero, { props: { variant: variant } })
    expect(getByTestId(TESTID)).toHaveAttribute('data-variant', variant)
  })

  it('exposes offset and bottomHeight as custom properties on the root', () => {
    const { getByTestId } = render(Hero, { props: { offset: '3.5rem', bottomHeight: '8rem' } })
    const root = getByTestId(TESTID)

    expect(root.style.getPropertyValue('--hero-banner-offset')).toBe('3.5rem')
    expect(root.style.getPropertyValue('--hero-banner-bottom-height')).toBe('8rem')
  })

  it('sets no custom properties when offset and bottomHeight are empty', () => {
    const { getByTestId } = render(Hero)
    const root = getByTestId(TESTID)

    expect(root.style.getPropertyValue('--hero-banner-offset')).toBe('')
    expect(root.style.getPropertyValue('--hero-banner-bottom-height')).toBe('')
  })

  it('drops its bottom rule when bordered is false', () => {
    const { getByTestId } = render(Hero, { props: { bordered: false } })
    expect(getByTestId(TESTID)).not.toHaveAttribute('data-bordered')
  })

  it('drops its vertical rhythm when padded is false', () => {
    const { getByTestId } = render(Hero, { props: { padded: false } })
    expect(getByTestId(TESTID)).not.toHaveAttribute('data-padded')
  })

  it('renders the background slot, hidden from assistive tech', () => {
    const { getByTestId, getByText } = render(Hero, {
      slots: { background: '<div>texture</div>', default: '<h1>Headline</h1>' }
    })
    const backdrop = getByText('texture').closest('[aria-hidden="true"]') as HTMLElement

    expect(backdrop).not.toBeNull()
    expect(getByTestId(TESTID)).toContainElement(backdrop)
  })

  it('renders no backdrop wrapper when neither the texture nor the slot asks for one', () => {
    const { getByTestId } = render(Hero, { slots: { default: '<h1>Headline</h1>' } })
    expect(getByTestId(TESTID).querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it.each(['dots', 'grid', 'dither', 'pixelate'] as const)(
    'paints the %s texture from the prop, with no slot to wire',
    (texture) => {
      const { getByTestId } = render(Hero, {
        props: { texture },
        slots: { default: '<h1>Headline</h1>' }
      })
      const layer = getByTestId('texture')

      expect(layer).toHaveAttribute('data-variant', texture)
      expect(layer.closest('[aria-hidden="true"]')).not.toBeNull()
    }
  )

  it('paints no texture by default', () => {
    const { queryByTestId } = render(Hero, { slots: { default: '<h1>Headline</h1>' } })
    expect(queryByTestId('texture')).toBeNull()
  })

  it('lets the background slot stand beside the texture', () => {
    const { getByTestId, getByText } = render(Hero, {
      props: { texture: 'dots' },
      slots: { background: '<div>artwork</div>', default: '<h1>Headline</h1>' }
    })
    const backdrop = getByText('artwork').closest('[aria-hidden="true"]') as HTMLElement

    expect(backdrop).not.toBeNull()
    expect(backdrop).toContainElement(getByTestId('texture'))
  })

  it.each(['start', 'center', 'end'] as const)(
    'carries the %s content alignment on data-align',
    (align) => {
      const { getByTestId } = render(Hero, { props: { variant: 'screen', align } })
      expect(getByTestId(TESTID)).toHaveAttribute('data-align', align)
    }
  )

  it('aligns the title block from align and mobileAlign and paints titleHighlight', () => {
    const { getByRole, getByText } = render(HeroTitle, {
      props: {
        title: 'on the edge.',
        titleHighlight: 'Build anything',
        align: 'center',
        mobileAlign: 'start'
      }
    })
    const header = getByRole('banner')
    expect(header).toHaveAttribute('data-align', 'center')
    expect(header).toHaveAttribute('data-mobile-align', 'start')
    expect(getByText('Build anything').tagName).toBe('SPAN')
  })

  it('leaves the title block mobile alignment unset by default', () => {
    const { getByRole } = render(HeroTitle, { props: { title: 'Headline' } })
    expect(getByRole('banner')).toHaveAttribute('data-align', 'start')
    expect(getByRole('banner')).not.toHaveAttribute('data-mobile-align')
  })

  it('centers its content by default', () => {
    const { getByTestId } = render(Hero, { props: { variant: 'screen' } })
    expect(getByTestId(TESTID)).toHaveAttribute('data-align', 'center')
  })

  it('passes the texture fade down to the layer it paints', () => {
    const { getByTestId } = render(Hero, {
      props: { texture: 'dots', textureFade: 'bottom' },
      slots: { default: '<h1>Headline</h1>' }
    })
    expect(getByTestId('texture')).toHaveAttribute('data-fade', 'bottom')
  })

  it('paints the texture at the medium pitch by default', () => {
    const { getByTestId } = render(Hero, {
      props: { texture: 'dots' },
      slots: { default: '<h1>Headline</h1>' }
    })
    expect(getByTestId('texture')).toHaveAttribute('data-size', 'medium')
  })

  it.each(['small', 'medium', 'large'] as const)(
    'passes the %s texture size down to the layer it paints',
    (textureSize) => {
      const { getByTestId } = render(Hero, {
        props: { texture: 'dots', textureSize },
        slots: { default: '<h1>Headline</h1>' }
      })
      expect(getByTestId('texture')).toHaveAttribute('data-size', textureSize)
    }
  )

  it('renders no asset window when neither slot is filled', () => {
    const { getByTestId } = render(Hero, { slots: { default: '<h1>Headline</h1>' } })
    const root = getByTestId(TESTID)

    expect(root.children).toHaveLength(1)
  })

  it('renders the top asset window when the slot is filled', () => {
    const { getByTestId, getByText } = render(Hero, {
      slots: { top: '<div>scene</div>', default: '<h1>Headline</h1>' }
    })
    expect(getByTestId(TESTID)).toContainElement(getByText('scene'))
  })

  it('hides the top asset window from assistive tech', () => {
    const { getByText } = render(Hero, {
      slots: { top: '<div>scene</div>', default: '<h1>Headline</h1>' }
    })
    expect(getByText('scene').closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('renders the bottom asset window and keeps it reachable', () => {
    const { getByTestId, getByText } = render(Hero, {
      slots: { bottom: '<div>carousel</div>', default: '<h1>Headline</h1>' }
    })
    const asset = getByText('carousel')

    expect(getByTestId(TESTID)).toContainElement(asset)
    expect(asset.closest('[aria-hidden="true"]')).toBeNull()
  })

  it('paints no floor texture by default', () => {
    const { getByTestId } = render(Hero, { slots: { default: '<h1>Headline</h1>' } })
    expect(getByTestId(TESTID).querySelector('[data-floor]')).toBeNull()
  })

  it.each(['dots', 'grid', 'dither', 'pixelate'] as const)(
    'stands the %s floor texture in the bottom window, with no slot to wire',
    (floorTexture) => {
      const { getByTestId } = render(Hero, {
        props: { floorTexture },
        slots: { default: '<h1>Headline</h1>' }
      })
      const layer = getByTestId('texture')

      expect(layer).toHaveAttribute('data-variant', floorTexture)
      expect(layer.closest('[data-floor]')).not.toBeNull()
    }
  )

  it('opens the floor window for the texture even with no bottom slot', () => {
    const { getByTestId } = render(Hero, {
      props: { floorTexture: 'pixelate' },
      slots: { default: '<h1>Headline</h1>' }
    })
    expect(getByTestId(TESTID).querySelector('[data-floor]')).not.toBeNull()
  })

  it('keeps the backdrop texture and the floor texture on separate layers', () => {
    const { getAllByTestId } = render(Hero, {
      props: { texture: 'dots', floorTexture: 'pixelate' },
      slots: { default: '<h1>Headline</h1>' }
    })
    const [backdrop, floor] = getAllByTestId('texture')

    expect(backdrop).toHaveAttribute('data-variant', 'dots')
    expect(backdrop.closest('[data-floor]')).toBeNull()
    expect(floor).toHaveAttribute('data-variant', 'pixelate')
    expect(floor.closest('[data-floor]')).not.toBeNull()
  })

  it('sizes the backdrop texture and the floor texture independently', () => {
    const { getAllByTestId } = render(Hero, {
      props: {
        texture: 'dots',
        textureSize: 'small',
        floorTexture: 'pixelate',
        floorTextureSize: 'large'
      },
      slots: { default: '<h1>Headline</h1>' }
    })
    const [backdrop, floor] = getAllByTestId('texture')

    expect(backdrop).toHaveAttribute('data-size', 'small')
    expect(floor).toHaveAttribute('data-size', 'large')
  })

  it('lets the bottom slot share the window with the floor texture', () => {
    const { getByTestId, getByText } = render(Hero, {
      props: { floorTexture: 'pixelate' },
      slots: { bottom: '<div>field</div>', default: '<h1>Headline</h1>' }
    })
    const window = getByTestId(TESTID).querySelector('[data-floor]') as HTMLElement

    expect(window).toContainElement(getByText('field'))
    expect(window).toContainElement(getByTestId('texture'))
  })

  it('stands no brand strip on the floor by default', () => {
    const { queryByTestId } = render(Hero, { slots: { default: '<h1>Headline</h1>' } })
    expect(queryByTestId('marquee')).toBeNull()
  })

  it('stands the brand strip on the floor when marquee is set', async () => {
    const { getByTestId, findByTestId } = render(Hero, {
      props: { marquee: true, marqueeMarks: ['Itau', 'NZN'] },
      slots: { default: '<h1>Headline</h1>' }
    })
    const strip = await findByTestId('marquee')

    expect(getByTestId(TESTID)).toContainElement(strip)
    expect(strip.closest('[aria-hidden="true"]')).toBeNull()
    expect(strip).toMatchTextContent('NZN')
  })

  it('names the strip with an overline when marqueeLabel is set', async () => {
    const { findByTestId } = render(Hero, {
      props: { marquee: true, marqueeMarks: ['NZN'], marqueeLabel: 'Trusted in production' },
      slots: { default: '<h1>Headline</h1>' }
    })
    const strip = await findByTestId('marquee')

    expect(strip).toMatchTextContent('Trusted in production')
    expect(strip.querySelector('ul')).toHaveAccessibleName('Trusted in production')
  })

  it('draws no strip when marquee is set without marks', () => {
    const { getByTestId } = render(Hero, {
      props: { marquee: true, marqueeLabel: 'Trusted in production', floorTexture: 'pixelate' },
      slots: { default: '<h1>Headline</h1>' }
    })

    expect(getByTestId(TESTID)).not.toMatchTextContent('Trusted in production')
    expect(getByTestId(TESTID).querySelector('[data-strip]')).toBeNull()
    expect(getByTestId(TESTID).querySelector('[data-slot="hero-bottom"]')?.children).toHaveLength(1)
  })

  it('ignores the removed carousel props', () => {
    const { queryByTestId } = render(Hero, {
      attrs: { carousel: true, carouselMarks: ['NZN'], carouselLabel: 'Old label' },
      slots: { default: '<h1>Headline</h1>' }
    })
    expect(queryByTestId('marquee')).toBeNull()
  })

  it('shares one floor between the bottom window and the strip', async () => {
    const { findByTestId, getByText } = render(Hero, {
      props: { marquee: true, marqueeMarks: ['NZN'] },
      slots: { bottom: '<div>field</div>', default: '<h1>Headline</h1>' }
    })
    const strip = await findByTestId('marquee')

    expect(strip.parentElement?.parentElement).toContainElement(getByText('field'))
  })

  it('leaves the copy in a single column when no media is slotted', () => {
    const { getByTestId, getByRole } = render(Hero, {
      slots: { default: '<h1>Headline</h1>' }
    })

    expect(getByTestId(TESTID)).not.toHaveAttribute('data-media')
    expect(getByRole('heading', { level: 1 }).parentElement?.childElementCount).toBe(1)
  })

  it('splits the column and keeps the copy first when media is slotted', () => {
    const { getByTestId, getByRole, getByText } = render(Hero, {
      slots: { default: '<h1>Headline</h1>', media: '<figure>Diagram</figure>' }
    })
    const heading = getByRole('heading', { level: 1 })
    const media = getByText('Diagram')
    const FOLLOWING = 4

    expect(getByTestId(TESTID)).toHaveAttribute('data-media')
    expect(heading.compareDocumentPosition(media) & FOLLOWING).toBe(FOLLOWING)
  })

  it('centres the media in its column by default and sets it on the end edge when mediaAlign is end', async () => {
    const { getByTestId, getByText, rerender } = render(Hero, {
      slots: { default: '<h1>Headline</h1>', media: '<figure>Diagram</figure>' }
    })

    expect(getByTestId(TESTID)).toHaveAttribute('data-media-align', 'center')
    expect(getByText('Diagram').parentElement).toHaveAttribute('data-media-align', 'center')

    await rerender({ mediaAlign: 'end' })

    expect(getByTestId(TESTID)).toHaveAttribute('data-media-align', 'end')
    expect(getByText('Diagram').parentElement).toHaveAttribute('data-media-align', 'end')
  })

  it('carries no media alignment when no media is slotted', () => {
    const { getByTestId } = render(Hero, {
      props: { mediaAlign: 'end' },
      slots: { default: '<h1>Headline</h1>' }
    })

    expect(getByTestId(TESTID)).not.toHaveAttribute('data-media-align')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(Hero, {
      slots: { background: '<div>texture</div>', default: '<h1>Headline</h1>' }
    })
    await expectNoA11yViolations(container)
  })

  it('has no accessibility violations with a textured backdrop', async () => {
    const { container } = render(Hero, {
      props: { texture: 'dots' },
      slots: { default: '<h1>Headline</h1>' }
    })
    await expectNoA11yViolations(container)
  })

  it('has no accessibility violations with both asset windows filled', async () => {
    const { container } = render(Hero, {
      props: { variant: 'screen', texture: 'dots', textureFade: 'bottom' },
      slots: {
        top: '<div>scene</div>',
        bottom: '<div>carousel</div>',
        default: '<h1>Headline</h1>'
      }
    })
    await expectNoA11yViolations(container)
  })

  it('has no accessibility violations with a floor texture', async () => {
    const { container } = render(Hero, {
      props: { floorTexture: 'pixelate' },
      slots: { default: '<h1>Headline</h1>' }
    })
    await expectNoA11yViolations(container)
  })

  it('has no accessibility violations with the brand strip on the floor', async () => {
    const { container, findByTestId } = render(Hero, {
      props: { marquee: true, marqueeMarks: ['NZN', 'Itau'] },
      slots: { default: '<h1>Headline</h1>' }
    })
    await findByTestId('marquee')
    await expectNoA11yViolations(container)
  })

  it('has no accessibility violations with a media column', async () => {
    const { container } = render(Hero, {
      slots: { default: '<h1>Headline</h1>', media: '<figure>Diagram</figure>' }
    })
    await expectNoA11yViolations(container)
  })
})
