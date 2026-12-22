import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'

import Actions from '../../../../examples/media-split/actions.vue'
import Default from '../../../../examples/media-split/default.vue'
import MediaLink from '../../../../examples/media-split/media-link.vue'
import MediaStart from '../../../../examples/media-split/media-start.vue'
import Placeholder from '../../../../examples/media-split/placeholder.vue'
import SecondAction from '../../../../examples/media-split/second-action.vue'
import Sizes from '../../../../examples/media-split/sizes.vue'
import Texture from '../../../../examples/media-split/texture.vue'
import TextureFade from '../../../../examples/media-split/texture-fade.vue'
import Undivided from '../../../../examples/media-split/undivided.vue'
import Vertical from '../../../../examples/media-split/vertical.vue'
import WithoutTexture from '../../../../examples/media-split/without-texture.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import SplitStack from '../../layout/split-stack/split-stack.vue'
import MediaSplit from './media-split.vue'

const TESTID = 'media-split'
const GROUND = 'texture'

const TITLE = 'See every request as it happens.'
const DESCRIPTION = 'Logs stream from every edge location in real time, with no agent to install.'
const EYEBROW = 'Observability'
const ALT = 'A live log stream showing requests from twelve edge locations'
const SRC = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

const FOLLOWING = 4

const EVERY_CORNER = 'top-start top-end bottom-start bottom-end'
const CELLS = [`${TESTID}__copy-cell`, `${TESTID}__media-cell`]

function columnsOf(container: HTMLElement): globalThis.Element[] {
  const grid = container.querySelector(`[data-testid="${TESTID}__cells"]`)
  return grid ? [...grid.children] : []
}

describe('MediaSplit', () => {
  it.each([
    ['actions', Actions],
    ['second-action', SecondAction],
    ['media-link', MediaLink]
  ])('teaches band actions at the 40px touch floor in the %s example', (_name, example) => {
    const { container } = render(example)
    const buttons = [...container.querySelectorAll('[data-testid="button"]')]

    expect(buttons.length).toBeGreaterThan(0)
    buttons.forEach((button) => expect(button).toHaveAttribute('data-size', 'large'))
    expect(container.querySelector('a[target="_blank"]')).toBeNull()
  })

  it('renders the band under the default testid', () => {
    const { getByTestId } = render(MediaSplit, { props: { title: TITLE } })

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(MediaSplit, {
      props: { title: TITLE },
      attrs: { 'data-testid': 'logs-band' }
    })

    expect(getByTestId('logs-band')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('renders the title as the band heading', () => {
    const { getByRole } = render(MediaSplit, { props: { title: TITLE } })

    expect(getByRole('heading', { level: 2 })).toMatchTextContent(TITLE)
  })

  it('exposes the band as a landmark named by its heading', () => {
    const { getByTestId, getByRole } = render(MediaSplit, { props: { title: TITLE } })
    const root = getByTestId(TESTID)

    expect(root.tagName).toBe('SECTION')
    expect(getByRole('region', { name: TITLE })).toBe(root)
    expect(getByRole('heading', { level: 2 })).toMatchTextContent(TITLE)
  })

  it('renders the description under the headline', () => {
    const { getByText } = render(MediaSplit, {
      props: { title: TITLE, description: DESCRIPTION }
    })

    expect(getByText(DESCRIPTION)).toBeInTheDocument()
  })

  it('steps the medium description down to body-sm on a phone, under the heading-md headline', () => {
    const { getByText } = render(MediaSplit, {
      props: { title: TITLE, description: DESCRIPTION }
    })

    const classes = getByText(DESCRIPTION).classList
    expect(classes.contains('group-data-[size=medium]/split:max-sm:text-body-sm')).toBe(true)
    expect(classes.contains('group-data-[size=medium]/split:text-body-md')).toBe(true)
  })

  it('lets the default slot replace the description prop', () => {
    const { getByText, queryByText } = render(MediaSplit, {
      props: { title: TITLE, description: DESCRIPTION },
      slots: { default: 'Sampling is off by default on every plan.' }
    })

    expect(getByText('Sampling is off by default on every plan.')).toBeInTheDocument()
    expect(queryByText(DESCRIPTION)).toBeNull()
  })

  it('renders no paragraph when neither the description nor the default slot is given', () => {
    const { container } = render(MediaSplit, { props: { title: TITLE } })

    expect(container.querySelector('p')).toBeNull()
  })

  it('renders no eyebrow when it is not set', () => {
    const { queryByText } = render(MediaSplit, { props: { title: TITLE } })

    expect(queryByText(EYEBROW)).toBeNull()
  })

  it('renders the eyebrow above the headline when it is set', () => {
    const { getByText, getByRole } = render(MediaSplit, {
      props: { title: TITLE, eyebrow: EYEBROW }
    })
    const eyebrow = getByText(EYEBROW)
    const heading = getByRole('heading', { level: 2 })

    expect(eyebrow.compareDocumentPosition(heading) & FOLLOWING).toBe(FOLLOWING)
  })

  it('renders the image from src with the alt it is given', () => {
    const { getByRole } = render(MediaSplit, { props: { title: TITLE, src: SRC, alt: ALT } })
    const image = getByRole('img', { name: ALT })

    expect(image.getAttribute('src')).toBe(SRC)
    expect(image.getAttribute('aria-hidden')).toBeNull()
  })

  it('hides an image given no alt from assistive technology', () => {
    const { container } = render(MediaSplit, { props: { title: TITLE, src: SRC } })
    const image = container.querySelector('img')

    expect(image).not.toBeNull()
    expect(image?.getAttribute('alt')).toBe('')
    expect(image?.getAttribute('aria-hidden')).toBe('true')
  })

  it('loads the image lazily, and eagerly at high fetch priority', () => {
    const lazy = render(MediaSplit, { props: { title: TITLE, src: SRC, alt: ALT } })
    const image = lazy.container.querySelector('img')
    expect(image?.getAttribute('loading')).toBe('lazy')
    expect(image?.getAttribute('fetchpriority')).toBe('auto')
    lazy.unmount()

    const { container } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, fetchPriority: 'high' }
    })
    const hero = container.querySelector('img')
    expect(hero?.getAttribute('loading')).toBe('eager')
    expect(hero?.getAttribute('fetchpriority')).toBe('high')
  })

  it('lets the media slot replace the image built from src', () => {
    const { getByTestId, container } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT },
      slots: { media: '<figure data-testid="request-chart">Requests per second</figure>' }
    })

    expect(getByTestId('request-chart')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })

  it('renders no media column when neither src nor the media slot is given', () => {
    const { container } = render(MediaSplit, {
      props: { title: TITLE, description: DESCRIPTION }
    })

    expect(container.querySelector('img')).toBeNull()
    expect(columnsOf(container as HTMLElement)).toHaveLength(1)
  })

  it('renders a media column beside the copy when src is given', () => {
    const { container } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT }
    })

    expect(columnsOf(container as HTMLElement)).toHaveLength(2)
  })

  it.each(['media-end', 'media-start'] as const)(
    'mirrors the %s variant onto data-variant',
    (variant) => {
      const { getByTestId } = render(MediaSplit, { props: { title: TITLE, variant: variant } })

      expect(getByTestId(TESTID).getAttribute('data-variant')).toBe(variant)
    }
  )

  it.each(['media-end', 'media-start'] as const)(
    'keeps the copy before the media in DOM order for the %s variant',
    (variant) => {
      const { container, getByRole } = render(MediaSplit, {
        props: { title: TITLE, description: DESCRIPTION, src: SRC, alt: ALT, variant: variant }
      })
      const heading = getByRole('heading', { level: 2 })
      const image = getByRole('img', { name: ALT })
      const [copy, media] = columnsOf(container as HTMLElement)

      expect(copy.contains(heading)).toBe(true)
      expect(media.contains(image)).toBe(true)
      expect(heading.compareDocumentPosition(image) & FOLLOWING).toBe(FOLLOWING)
    }
  )

  it.each(['horizontal', 'vertical'] as const)(
    'mirrors the %s orientation onto data-orientation',
    (orientation) => {
      const { getByTestId } = render(MediaSplit, { props: { title: TITLE, orientation } })

      expect(getByTestId(TESTID).getAttribute('data-orientation')).toBe(orientation)
    }
  )

  it('keeps both cells in a vertical band', () => {
    const { container } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, orientation: 'vertical' }
    })

    expect(columnsOf(container as HTMLElement)).toHaveLength(2)
  })

  it('keeps the copy first in DOM for a vertical band that leads with its media', () => {
    const { container, getByRole } = render(MediaSplit, {
      props: {
        title: TITLE,
        description: DESCRIPTION,
        src: SRC,
        alt: ALT,
        orientation: 'vertical',
        variant: 'media-start'
      }
    })
    const heading = getByRole('heading', { level: 2 })
    const image = getByRole('img', { name: ALT })
    const [copy, media] = columnsOf(container as HTMLElement)

    expect(copy.contains(heading)).toBe(true)
    expect(media.contains(image)).toBe(true)
    expect(heading.compareDocumentPosition(image) & FOLLOWING).toBe(FOLLOWING)
  })

  it('draws the seam unless the band asks for none', () => {
    const divided = render(MediaSplit, { props: { title: TITLE, src: SRC, alt: ALT } })
    expect(divided.getByTestId(TESTID).getAttribute('data-divided')).toBe('true')

    const seamless = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, divided: false }
    })
    expect(seamless.getAllByTestId(TESTID)[1].getAttribute('data-divided')).toBeNull()
  })

  it('mirrors its media fill and type scale on the root', () => {
    const plain = render(MediaSplit, { props: { title: TITLE, src: SRC, alt: ALT } })
    expect(plain.getByTestId(TESTID).getAttribute('data-media-fill')).toBe('surface')
    expect(plain.getByTestId(TESTID).getAttribute('data-size')).toBe('medium')

    const large = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, mediaFill: 'canvas', size: 'large' }
    })
    const root = large.getAllByTestId(TESTID)[1]
    expect(root.getAttribute('data-media-fill')).toBe('canvas')
    expect(root.getAttribute('data-size')).toBe('large')
  })

  it('mirrors its copy alignment on the root, top by default', () => {
    const flush = render(MediaSplit, { props: { title: TITLE, src: SRC, alt: ALT } })
    expect(flush.getByTestId(TESTID).getAttribute('data-align')).toBe('start')

    const centred = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, align: 'center' }
    })
    expect(centred.getAllByTestId(TESTID)[1].getAttribute('data-align')).toBe('center')
  })

  it('grounds the media column on the texture the band paints', () => {
    const { container, getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT }
    })
    const ground = getByTestId(GROUND)
    const [, media] = columnsOf(container as HTMLElement)

    expect(media.contains(ground)).toBe(true)
    expect(ground.getAttribute('data-variant')).toBe('grid')
    expect(ground.getAttribute('data-size')).toBe('medium')
    expect(ground.getAttribute('data-fade')).toBe('vignette')
    expect(ground.getAttribute('aria-hidden')).toBe('true')
  })

  it('lets the band name its own material, pitch and fade', () => {
    const { getByTestId } = render(MediaSplit, {
      props: {
        title: TITLE,
        src: SRC,
        alt: ALT,
        texture: 'pixelate',
        textureSize: 'small',
        textureFade: 'edges'
      }
    })
    const ground = getByTestId(GROUND)

    expect(ground.getAttribute('data-variant')).toBe('pixelate')
    expect(ground.getAttribute('data-size')).toBe('small')
    expect(ground.getAttribute('data-fade')).toBe('edges')
  })

  it('keeps the layer but paints nothing when the texture is none', () => {
    const { getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, texture: 'none' }
    })

    expect(getByTestId(GROUND).getAttribute('data-variant')).toBe('none')
  })

  it('runs the media flush to the cell unless the band asks for the inset', () => {
    const flush = render(MediaSplit, { props: { title: TITLE, src: SRC, alt: ALT } })
    expect(flush.getByTestId(TESTID).getAttribute('data-media-padded')).toBeNull()

    const padded = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, mediaPadded: true }
    })
    expect(padded.getAllByTestId(TESTID)[1].getAttribute('data-media-padded')).toBe('true')
  })

  it.each(['medium', 'large'] as const)(
    'insets padded media by the copy cell padding at size=%s',
    (size) => {
      const { getByTestId } = render(MediaSplit, {
        props: { title: TITLE, src: SRC, alt: ALT, mediaPadded: true, size }
      })
      const copy = getByTestId(`${TESTID}__copy-cell`).firstElementChild as HTMLElement
      const media = getByTestId(`${TESTID}__media`)

      expect(getComputedStyle(media).paddingTop).toBe(getComputedStyle(copy).paddingTop)
    }
  )

  it('draws no frame of its own by default', () => {
    const { queryByTestId } = render(MediaSplit, { props: { title: TITLE } })

    expect(queryByTestId('registration-frame')).toBeNull()
  })

  it('draws its own registration frame when framed', () => {
    const { getByTestId } = render(MediaSplit, { props: { title: TITLE, framed: true } })

    expect(getByTestId('registration-frame')).toBeInTheDocument()
  })

  it('leaves its cells unmarked by default', () => {
    const { getByTestId } = render(MediaSplit, { props: { title: TITLE, src: SRC, alt: ALT } })

    for (const cell of CELLS) expect(getByTestId(cell)).not.toHaveAttribute('data-marks')
  })

  it('frames the copy and the media as two cells, each with its four marks, when framed', () => {
    const { getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, framed: true }
    })

    expect(getByTestId('registration-frame').getAttribute('data-borders')).toBe('bottom')
    expect(getByTestId('registration-frame').getAttribute('data-marks')).toBe('none')
    for (const cell of CELLS) {
      expect(getByTestId(cell).getAttribute('data-marks')).toBe(EVERY_CORNER)
      expect(getByTestId(cell).getAttribute('data-borders')).toBe('none')
    }
  })

  it('frames one cell when a framed band has no media', () => {
    const { getByTestId, queryByTestId } = render(MediaSplit, {
      props: { title: TITLE, framed: true }
    })

    expect(getByTestId(`${TESTID}__copy-cell`).getAttribute('data-marks')).toBe(EVERY_CORNER)
    expect(queryByTestId(`${TESTID}__media-cell`)).toBeNull()
  })

  it('frames its two cells inside a band stack without drawing rules of its own', () => {
    const { getByTestId, queryByTestId } = render(SplitStack, {
      slots: { default: () => h(MediaSplit, { title: TITLE, src: SRC, alt: ALT }) }
    })

    expect(queryByTestId('registration-frame')).toBeNull()
    for (const cell of CELLS) {
      expect(getByTestId(cell).getAttribute('data-marks')).toBe(EVERY_CORNER)
      expect(getByTestId(cell).getAttribute('data-borders')).toBe('none')
    }
  })

  it('keeps the copy cell before the media cell in DOM order when the cells are framed', () => {
    const { getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, framed: true, variant: 'media-start' }
    })
    const [copy, media] = CELLS.map((cell) => getByTestId(cell))

    expect(copy.compareDocumentPosition(media) & FOLLOWING).toBe(FOLLOWING)
    expect(copy.getAttribute('data-orientation')).toBe('horizontal')
  })

  it('has no a11y violations with its cells framed', async () => {
    const { container } = render(MediaSplit, {
      props: {
        title: TITLE,
        description: DESCRIPTION,
        src: SRC,
        alt: ALT,
        framed: true,
        mediaHref: '/site/docs'
      }
    })

    await expectNoA11yViolations(container)
  })

  it.each(['canvas', 'surface'] as const)('mirrors the %s fill onto data-fill', (fill) => {
    const { getByTestId } = render(MediaSplit, { props: { title: TITLE, fill } })

    expect(getByTestId(TESTID).getAttribute('data-fill')).toBe(fill)
  })

  it('renders further copy-column content from the content slot', () => {
    const { getByText } = render(MediaSplit, {
      props: { title: TITLE },
      slots: { content: '<ul><li>Azion CLI</li></ul>' }
    })

    expect(getByText('Azion CLI')).toBeInTheDocument()
  })

  it('renders no ground when the band has no media', () => {
    const { queryByTestId } = render(MediaSplit, { props: { title: TITLE } })

    expect(queryByTestId(GROUND)).toBeNull()
  })

  it('renders the controls placed in the actions slot', () => {
    const { getByRole } = render(MediaSplit, {
      props: { title: TITLE },
      slots: { actions: '<button type="button">Read the guide</button>' }
    })

    expect(getByRole('button', { name: 'Read the guide' })).toBeInTheDocument()
  })

  it.each([
    [390, 'stacks the actions full width'],
    [1100, 'lays the actions in one row at their own width']
  ])('at %ipx %s', (width) => {
    const { getAllByRole } = render({
      render: () =>
        h('div', { style: `width:${width}px` }, [
          h(
            MediaSplit,
            { title: TITLE, src: SRC, alt: ALT },
            {
              actions: () => [
                h('a', { href: '/signup', style: 'display:inline-flex' }, 'Start for free'),
                h('a', { href: '/templates', style: 'display:inline-flex' }, 'Browse all templates')
              ]
            }
          )
        ])
    })
    const [first, second] = getAllByRole('link').map((link) => link.getBoundingClientRect())
    const row = (getAllByRole('link')[0]!.parentElement as HTMLElement).getBoundingClientRect()

    if (width < 640) {
      expect(first!.width).toBeCloseTo(row.width, 0)
      expect(second!.width).toBeCloseTo(row.width, 0)
      expect(second!.top).toBeGreaterThan(first!.top)
    } else {
      expect(second!.top).toBeCloseTo(first!.top, 0)
      expect(first!.width + second!.width).toBeLessThan(row.width)
    }
  })

  it('renders no control when the actions slot is not passed', () => {
    const { container } = render(MediaSplit, { props: { title: TITLE } })

    expect(container.querySelector('button')).toBeNull()
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = render(MediaSplit, {
      props: { title: TITLE, description: DESCRIPTION, eyebrow: EYEBROW, src: SRC, alt: ALT },
      slots: { actions: '<button type="button">Read the guide</button>' }
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations when the image is decorative', async () => {
    const { container } = render(MediaSplit, {
      props: { title: TITLE, description: DESCRIPTION, src: SRC, variant: 'media-start' }
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations as a seamless vertical band', async () => {
    const { container } = render(MediaSplit, {
      props: {
        title: TITLE,
        description: DESCRIPTION,
        eyebrow: EYEBROW,
        src: SRC,
        alt: ALT,
        orientation: 'vertical',
        variant: 'media-start',
        divided: false
      }
    })

    await expectNoA11yViolations(container)
  })

  it('leaves the media cell inert without mediaHref', () => {
    const { getByTestId, queryByRole } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT }
    })

    const media = getByTestId(`${TESTID}__media`)
    expect(media.tagName).toBe('DIV')
    expect(queryByRole('link')).toBeNull()
  })

  it('turns the media cell into one link named by the band title', () => {
    const { getByRole, getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, mediaHref: '/site/docs' }
    })

    const link = getByRole('link', { name: TITLE })
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/site/docs')
    expect(link).toBe(getByTestId(`${TESTID}__media-link`))
    expect(getByTestId(TESTID).getAttribute('data-media-href')).toBe('true')
    expect(getByRole('img', { name: ALT }).closest('a')).toBeNull()
  })

  it('takes the media link out of the tab order when an action repeats its destination', async () => {
    const { getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, mediaHref: '/site/docs' },
      slots: { actions: '<a href="/site/docs">Learn more</a>' }
    })
    await nextTick()

    expect(getByTestId(`${TESTID}__media-link`).getAttribute('tabindex')).toBe('-1')
  })

  it('keeps the media link in the tab order when the action goes elsewhere', async () => {
    const { getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, mediaHref: '/site/docs' },
      slots: { actions: '<a href="/site/pricing">Pricing</a>' }
    })
    await nextTick()

    expect(getByTestId(`${TESTID}__media-link`).hasAttribute('tabindex')).toBe(false)
  })

  it('moves Tab from the actions to the media link, in DOM order', async () => {
    const user = userEvent.setup()
    const { getByRole, getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, mediaHref: '/site/docs' },
      slots: { actions: '<a href="/site/pricing">Pricing</a>' }
    })
    await nextTick()

    await user.tab()
    expect(document.activeElement).toBe(getByRole('link', { name: 'Pricing' }))
    await user.tab()
    expect(document.activeElement).toBe(getByTestId(`${TESTID}__media-link`))
  })

  it('draws the chevron affordance as decoration inside that one link', () => {
    const { getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, mediaHref: '/site/docs' }
    })

    const affordance = getByTestId(`${TESTID}__media-affordance`)
    expect(affordance.getAttribute('aria-hidden')).toBe('true')
    expect(affordance.closest('a')).toBe(getByTestId(`${TESTID}__media-link`))
    expect(affordance.querySelector('button')).toBeNull()
  })

  it('offsets the chevron affordance toward the closing side in both directions', () => {
    const { getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, mediaHref: '/site/docs' }
    })

    const classes = getByTestId(`${TESTID}__media-affordance`).classList
    expect(classes.contains('translate-x-1')).toBe(true)
    expect(classes.contains('rtl:-translate-x-1')).toBe(true)
    expect(classes.contains('rtl:group-hover/split:translate-x-0')).toBe(true)
  })

  it('floors the actions on a centered band, setting only the copy on the middle', () => {
    const { getByText } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, align: 'center' },
      slots: { actions: '<a href="/site/docs">Read the guide</a>' }
    })

    const copy = getByText(TITLE).parentElement!
    expect(copy.classList.contains('group-data-[align=center]/split:my-auto')).toBe(true)
    expect(
      copy.parentElement!.classList.contains('group-data-[align=center]/split:justify-center')
    ).toBe(false)
  })

  it('grows the chevron affordance to the large button on a large band', () => {
    const { getByTestId } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, mediaHref: '/site/docs', size: 'large' }
    })

    const classes = getByTestId(`${TESTID}__media-affordance`).classList
    expect(classes.contains('group-data-[size=large]/split:h-(--height-control-lg)')).toBe(true)
    expect(classes.contains('group-data-[size=large]/split:bottom-(--spacing-2xl)')).toBe(true)
  })

  it('nudges the action glyph toward its own end on band hover in both directions', () => {
    const { getByText } = render(MediaSplit, {
      props: { title: TITLE, src: SRC, alt: ALT, mediaHref: '/site/docs' },
      slots: { actions: '<a href="/site/docs">Read the guide</a>' }
    })

    const classes = getByText('Read the guide').parentElement!.classList
    expect(
      classes.contains(
        'group-data-[media-href]/split:group-hover/split:[&>a_[data-animated]]:translate-x-0.5'
      )
    ).toBe(true)
    expect(
      classes.contains(
        'rtl:group-data-[media-href]/split:group-hover/split:[&>a_[data-animated]]:-translate-x-0.5'
      )
    ).toBe(true)
  })

  it('has no a11y violations with a linked media cell', async () => {
    const { container } = render(MediaSplit, {
      props: { title: TITLE, description: DESCRIPTION, src: SRC, alt: ALT, mediaHref: '/site/docs' }
    })

    await expectNoA11yViolations(container)
  })

  describe('clickable band', () => {
    afterEach(() => {
      vi.restoreAllMocks()
    })

    function stubOpen() {
      return vi.spyOn(globalThis, 'open').mockImplementation(() => null)
    }

    it('follows mediaHref from a click anywhere on the band', async () => {
      const open = stubOpen()
      const { getByRole } = render(MediaSplit, {
        props: {
          title: TITLE,
          description: DESCRIPTION,
          src: SRC,
          alt: ALT,
          mediaHref: '/site/docs'
        }
      })

      await fireEvent.click(getByRole('heading', { level: 2 }), { metaKey: true })

      expect(open).toHaveBeenCalledWith('/site/docs', '_blank', 'noopener,noreferrer')
    })

    it('leaves a link in the actions slot to its own destination', async () => {
      const open = stubOpen()
      const { getByRole } = render(MediaSplit, {
        props: { title: TITLE, src: SRC, alt: ALT, mediaHref: '/site/docs' },
        slots: { actions: () => h('a', { href: '/site/pricing' }, 'Pricing') }
      })

      await fireEvent.click(getByRole('link', { name: 'Pricing' }), { metaKey: true })

      expect(open).not.toHaveBeenCalled()
    })

    it('stays inert without mediaHref', async () => {
      const open = stubOpen()
      const { getByRole } = render(MediaSplit, { props: { title: TITLE, src: SRC, alt: ALT } })

      await fireEvent.click(getByRole('heading', { level: 2 }), { metaKey: true })

      expect(open).not.toHaveBeenCalled()
    })

    it('stays inert when the band has no media to carry the link', async () => {
      const open = stubOpen()
      const { getByRole, getByTestId, queryByRole } = render(MediaSplit, {
        props: { title: TITLE, mediaHref: '/site/docs' }
      })

      expect(getByTestId('media-split').hasAttribute('data-media-href')).toBe(false)
      expect(queryByRole('link')).toBeNull()
      await fireEvent.click(getByRole('heading', { level: 2 }), { metaKey: true })

      expect(open).not.toHaveBeenCalled()
    })

    it('stays inert with a javascript: mediaHref', async () => {
      const open = stubOpen()
      const { getByRole, getByTestId } = render(MediaSplit, {
        props: { title: TITLE, src: SRC, alt: ALT, mediaHref: 'javascript:alert(1)' }
      })

      await fireEvent.click(getByRole('heading', { level: 2 }), { metaKey: true })

      expect(open).not.toHaveBeenCalled()
      expect(getByTestId('media-split__media').hasAttribute('href')).toBe(false)
    })

    it('yields to a consumer click listener that prevents the default', async () => {
      const open = stubOpen()
      const { getByRole } = render(MediaSplit, {
        props: { title: TITLE, src: SRC, alt: ALT, mediaHref: '/site/docs' },
        attrs: { onClick: (event: MouseEvent) => event.preventDefault() }
      })

      await fireEvent.click(getByRole('heading', { level: 2 }), { metaKey: true })

      expect(open).not.toHaveBeenCalled()
    })
  })

  it('opens the band with an h2 by default', () => {
    const { getByRole } = render(MediaSplit, { props: { title: TITLE } })

    expect(getByRole('heading', { level: 2 })).toMatchTextContent(TITLE)
  })

  it('drops the headline to an h3 for a sub-band', () => {
    const { getByRole } = render(MediaSplit, { props: { title: TITLE, headingLevel: 3 } })

    expect(getByRole('heading', { level: 3 })).toMatchTextContent(TITLE)
  })

  describe('slot presence', () => {
    it('follows a v-if slot that appears and disappears after mount', async () => {
      const shown = ref(false)
      const { queryByTestId } = render({
        components: { MediaSplit },
        setup: () => ({ shown }),
        template: `<MediaSplit title="Edge"><template v-if="shown" #media><span data-testid="probe">Slotted</span></template></MediaSplit>`
      })
      expect(queryByTestId('media-split__media-cell')).toBeNull()

      shown.value = true
      await nextTick()
      expect(queryByTestId('media-split__media-cell')).not.toBeNull()
      expect(queryByTestId('probe')).not.toBeNull()

      shown.value = false
      await nextTick()
      expect(queryByTestId('media-split__media-cell')).toBeNull()
      expect(queryByTestId('probe')).toBeNull()
    })
  })

  describe('examples', () => {
    it.each([
      ['Default', Default, 'media-end', 'horizontal'],
      ['MediaStart', MediaStart, 'media-start', 'horizontal'],
      ['Vertical', Vertical, 'media-start', 'vertical']
    ])(
      'sets the media where its name says in the %s example',
      (_, example, variant, orientation) => {
        const root = render(example).getByTestId(TESTID)

        expect(root).toHaveAttribute('data-variant', variant)
        expect(root).toHaveAttribute('data-orientation', orientation)
      }
    )

    it('lays the whole size scale side by side in the Sizes example', () => {
      const { getAllByTestId } = render(Sizes)

      expect(getAllByTestId(TESTID).map((band) => band.getAttribute('data-size'))).toEqual([
        'medium',
        'large'
      ])
    })

    it('draws the library placeholder as the media in the Placeholder example', async () => {
      const { getByTestId } = render(Placeholder)

      await vi.waitFor(() =>
        expect(getByTestId('illustration')).toHaveAttribute('data-placeholder', 'true')
      )
    })

    it.each([
      ['Actions', Actions, ['secondary']],
      ['SecondAction', SecondAction, ['secondary', 'outline']]
    ])('floors the actions its name says in the %s example', (_, example, variants) => {
      const { container } = render(example)
      const buttons = [...container.querySelectorAll('[data-testid="button"]')]

      expect(buttons.map((button) => button.getAttribute('data-variant'))).toEqual(variants)
    })

    it('closes the seam on a surface plate in the Undivided example', () => {
      const root = render(Undivided).getByTestId(TESTID)

      expect(root).not.toHaveAttribute('data-divided')
      expect(root).toHaveAttribute('data-fill', 'surface')
    })

    it.each([
      ['Texture', Texture, 'dots', 'small', 'vignette'],
      ['TextureFade', TextureFade, 'dither', 'medium', 'edges'],
      ['WithoutTexture', WithoutTexture, 'none', 'medium', 'vignette']
    ])(
      'grounds the media on the material its name says in the %s example',
      (_, example, variant, size, fade) => {
        const ground = render(example).getByTestId(GROUND)

        expect(ground).toHaveAttribute('data-variant', variant)
        expect(ground).toHaveAttribute('data-size', size)
        expect(ground).toHaveAttribute('data-fade', fade)
      }
    )

    it('makes the whole band one link named by its title in the MediaLink example', () => {
      const { getByRole, getByTestId } = render(MediaLink)

      expect(getByTestId(TESTID)).toHaveAttribute('data-media-href', 'true')
      expect(
        getByRole('link', { name: 'Build AI applications on the same platform.' })
      ).toHaveAttribute('href', '/site/docs')
    })
  })
})
