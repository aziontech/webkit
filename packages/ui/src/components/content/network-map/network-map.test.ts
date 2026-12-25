import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'

import Animated from '../../../../examples/network-map/animated.vue'
import Cities from '../../../../examples/network-map/cities.vue'
import Default from '../../../../examples/network-map/default.vue'
import Densities from '../../../../examples/network-map/densities.vue'
import Fades from '../../../../examples/network-map/fades.vue'
import Globe from '../../../../examples/network-map/globe.vue'
import Regions from '../../../../examples/network-map/regions.vue'
import Traffic from '../../../../examples/network-map/traffic.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { NETWORK_MAP_CITIES, NETWORK_MAP_VIEWS } from './lib/cities'
import { drawLand, drawNodes, haloRadius, type Paint, placeLabels } from './lib/draw'
import { type Frame, globeProjector, landDots, mapProjector, routePairs } from './lib/geometry'
import NetworkMap from './network-map.vue'

const TESTID = 'network-map'

const FADES = ['none', 'top', 'bottom', 'left', 'right', 'edges', 'vignette'] as const

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))

async function mount(props: Record<string, unknown> = {}) {
  const view = render({
    render: () =>
      h('div', { style: { position: 'relative', width: '640px', height: '320px' } }, [
        h(NetworkMap, props)
      ])
  })
  await nextTick()
  await frame()
  await frame()
  return view
}

function inkedPixels(canvas: HTMLCanvasElement) {
  const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
  let count = 0
  for (let index = 3; index < data.length; index += 4) if (data[index]! > 0) count += 1
  return count
}

const FRAME: Frame = {
  width: 800,
  height: 400,
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  anchorX: 0.5,
  anchorY: 0.5
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('NetworkMap', () => {
  it('renders with the default testid and its defaults mirrored on the root', async () => {
    const { getByTestId } = await mount()
    const root = getByTestId(TESTID)

    expect(root).toHaveAttribute('data-projection', 'map')
    expect(root).toHaveAttribute('data-region', 'world')
    expect(root).toHaveAttribute('data-density', 'medium')
    expect(root).toHaveAttribute('data-fade', 'none')
    expect(root).not.toHaveAttribute('data-moving')
    expect(getByTestId(`${TESTID}__canvas`).tagName).toBe('CANVAS')
  })

  it('lets a consumer-supplied data-testid win', async () => {
    const { getByTestId, queryByTestId } = await mount({ 'data-testid': 'custom-map' })

    expect(getByTestId('custom-map')).toBeInTheDocument()
    expect(getByTestId('custom-map__canvas')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('hides the layer from assistive tech and pointer input', async () => {
    const { getByTestId } = await mount()
    const root = getByTestId(TESTID)

    expect(root).toHaveAttribute('aria-hidden', 'true')
    expect(root).toHaveClass('pointer-events-none')
  })

  it('marks a custom view as a custom region', async () => {
    const { getByTestId } = await mount({ region: { longitude: 0, latitude: 0, zoom: 2 } })

    expect(getByTestId(TESTID)).toHaveAttribute('data-region', 'custom')
  })

  it.each(FADES)('mirrors fade="%s" on the root', async (fade) => {
    const { getByTestId } = await mount({ fade })

    expect(getByTestId(TESTID)).toHaveAttribute('data-fade', fade)
  })

  it.each(['map', 'globe'] as const)(
    'draws the %s projection on the canvas',
    async (projection) => {
      const { getByTestId } = await mount({ projection })

      expect(inkedPixels(getByTestId(`${TESTID}__canvas`) as HTMLCanvasElement)).toBeGreaterThan(
        500
      )
    }
  )

  it('lights more of the network as the density rises', async () => {
    const counts: number[] = []
    for (const density of ['none', 'low', 'high']) {
      const { getByTestId, unmount } = await mount({ density, opacity: 0 })
      counts.push(inkedPixels(getByTestId(`${TESTID}__canvas`) as HTMLCanvasElement))
      unmount()
    }

    expect(counts[0]).toBe(0)
    expect(counts[1]).toBeGreaterThan(0)
    expect(counts[2]).toBeGreaterThan(counts[1]!)
  })

  it('draws only the given cities with replaceCities', async () => {
    const own = await mount({ opacity: 0, density: 'low' })
    const full = inkedPixels(own.getByTestId(`${TESTID}__canvas`) as HTMLCanvasElement)
    own.unmount()
    const { getByTestId } = await mount({
      opacity: 0,
      density: 'low',
      replaceCities: true,
      cities: [{ name: 'Lisbon', longitude: -9.14, latitude: 38.72 }]
    })
    const single = inkedPixels(getByTestId(`${TESTID}__canvas`) as HTMLCanvasElement)

    expect(single).toBeGreaterThan(0)
    expect(single).toBeLessThan(full)
  })

  it('stays still unless animated', async () => {
    const { container, getByTestId } = await mount({ traffic: true })

    expect(getByTestId(TESTID)).not.toHaveAttribute('data-moving')
    expect(container.querySelector('canvas')!.getAnimations()).toHaveLength(0)
  })

  it('plays one motion that ends within five seconds when animated', async () => {
    const { container, getByTestId } = await mount({
      projection: 'globe',
      animated: true,
      traffic: true
    })
    const canvas = container.querySelector('canvas')!

    await vi.waitFor(() => expect(canvas.getAnimations()).toHaveLength(1))
    expect(getByTestId(TESTID)).toHaveAttribute('data-moving')
    const end = Number(canvas.getAnimations()[0]!.effect!.getComputedTiming().endTime)
    expect(end).toBeLessThanOrEqual(5000)

    canvas.getAnimations()[0]!.finish()
    await vi.waitFor(() => expect(getByTestId(TESTID)).not.toHaveAttribute('data-moving'))
  })

  it('replays the motion for a new view, not for an equal view object', async () => {
    const view = render(NetworkMap, {
      props: { animated: true, region: { longitude: 0, latitude: 0, zoom: 2 } },
      attrs: { style: 'position: relative; width: 640px; height: 320px' }
    })
    const root = view.getByTestId(TESTID)
    const canvas = view.container.querySelector('canvas')!
    await vi.waitFor(() => expect(canvas.getAnimations()).toHaveLength(1))
    canvas.getAnimations()[0]!.finish()
    await vi.waitFor(() => expect(root).not.toHaveAttribute('data-moving'))

    await view.rerender({ region: { longitude: 0, latitude: 0, zoom: 2 } })
    await nextTick()
    expect(root).not.toHaveAttribute('data-moving')

    await view.rerender({ region: { longitude: 40, latitude: 0, zoom: 2 } })
    await nextTick()
    expect(root).toHaveAttribute('data-moving')
  })

  it('draws the city names rightward from their dots on a right-to-left page', async () => {
    const drawn = new Set<string>()
    vi.spyOn(CanvasRenderingContext2D.prototype, 'fillText').mockImplementation(function (
      this: CanvasRenderingContext2D
    ) {
      drawn.add(`${this.direction} ${this.textAlign}`)
    })
    render({ render: () => h('div', { dir: 'rtl' }, [h(Cities)]) })
    await vi.waitFor(() => expect(drawn.size).toBeGreaterThan(0))

    expect([...drawn]).toEqual(['ltr left'])
  })

  it('turns the globe into place by an amount duration sets', async () => {
    const pixels = async (props: Record<string, unknown>) => {
      const view = await mount({ projection: 'globe', density: 'none', ...props })
      const canvas = view.getByTestId(`${TESTID}__canvas`) as HTMLCanvasElement
      const data = Array.from(
        canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
      )
      view.unmount()
      return data.join(',')
    }
    const settled = await pixels({})

    expect(await pixels({ animated: true, duration: 0 })).toBe(settled)
    expect(await pixels({ animated: true, duration: 4 })).not.toBe(settled)
  })

  it('plays no motion under reduced motion', async () => {
    const matchMedia = window.matchMedia.bind(window)
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) =>
      query.includes('prefers-reduced-motion')
        ? ({
            ...matchMedia(query),
            matches: true,
            addEventListener() {},
            removeEventListener() {}
          } as MediaQueryList)
        : matchMedia(query)
    )
    const { container, getByTestId } = await mount({ animated: true, traffic: true })
    await frame()

    expect(container.querySelector('canvas')!.getAnimations()).toHaveLength(0)
    expect(getByTestId(TESTID)).not.toHaveAttribute('data-moving')
  })

  it('has no axe violations', async () => {
    const { container } = await mount({ animated: true, traffic: true, labels: 'hubs' })

    await expectNoA11yViolations(container)
  })

  describe('geometry', () => {
    it('fits the whole world in the box on the flat map at scale 1', () => {
      const { project } = mapProjector({ longitude: 0, latitude: 10, zoom: 1 }, FRAME)
      const west = project(-179.9, 10)!
      const east = project(179.9, 10)!

      expect(west.x).toBeCloseTo(0, 0)
      expect(east.x).toBeCloseTo(800, 0)
    })

    it('parks the drawing at its anchor and shifts it by a fraction of its own size', () => {
      const view = { longitude: 0, latitude: 0, zoom: 1 }
      const small = { ...FRAME, scale: 0.5 }

      expect(globeProjector(view, { ...small, anchorX: 0 }).cx).toBe(100)
      expect(globeProjector(view, { ...small, anchorX: 1 }).cx).toBe(700)
      expect(globeProjector(view, { ...small, offsetX: 0.5 }).cx).toBe(500)
      expect(mapProjector(view, { ...small, anchorY: 0 }).cy).toBeCloseTo(77.78, 1)
    })

    it('hides the far side of the globe', () => {
      const { project } = globeProjector({ longitude: 0, latitude: 0, zoom: 1 }, FRAME)

      expect(project(0, 0)).not.toBeNull()
      expect(project(180, 0)).toBeNull()
    })

    it('zooms by the view zoom', () => {
      const base = globeProjector(NETWORK_MAP_VIEWS.world, FRAME).radius
      const europe = globeProjector(NETWORK_MAP_VIEWS.europe, FRAME).radius

      expect(europe / base).toBeCloseTo(
        NETWORK_MAP_VIEWS.europe.zoom / NETWORK_MAP_VIEWS.world.zoom
      )
    })

    it('links every hub to its nearest hubs, each pair once', () => {
      const pairs = routePairs(NETWORK_MAP_CITIES, 2)
      const keys = pairs.map(([from, to]) => [from.name, to.name].sort().join('|'))

      expect(new Set(keys).size).toBe(keys.length)
      expect(pairs.every(([from, to]) => from.tier !== 'city' && to.tier !== 'city')).toBe(true)
      expect(keys).toContain('Rio de Janeiro|São Paulo')
    })

    it('caches the landmass dots per projection', () => {
      expect(landDots(true)).toBe(landDots(true))
      expect(landDots(true).length).toBeGreaterThan(1000)
      expect(landDots(false).length).toBeGreaterThan(1000)
    })
  })

  describe('globe halo', () => {
    const contextOf = (width: number, height: number, ratio = 2) => {
      const canvas = document.createElement('canvas')
      canvas.width = width * ratio
      canvas.height = height * ratio
      const context = canvas.getContext('2d') as CanvasRenderingContext2D
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      return context
    }

    it('keeps the halo inside the canvas when the sphere fills it, so it never ends in a straight edge', () => {
      expect(haloRadius(contextOf(480, 480), 240, 240, 240)).toBe(240)
      expect(haloRadius(contextOf(480, 480), 230, 240, 240)).toBe(240)
    })

    it('draws the full halo when the frame has room for it', () => {
      expect(haloRadius(contextOf(800, 480), 200, 400, 240)).toBeCloseTo(224)
    })

    it('fades the halo to transparent at the canvas edge of a brand globe', () => {
      const context = contextOf(240, 240, 1)
      const frameBox: Frame = {
        width: 240,
        height: 240,
        scale: 1,
        anchorX: 0.5,
        anchorY: 0.5,
        offsetX: 0,
        offsetY: 0
      }
      const projection = globeProjector(NETWORK_MAP_VIEWS.world, frameBox)
      const halo = haloRadius(context, projection.radius, projection.cx, projection.cy)
      expect(projection.cy - halo).toBeGreaterThanOrEqual(-0.001)
      expect(projection.cx + halo).toBeLessThanOrEqual(240.001)
    })
  })

  describe('city names', () => {
    const REGION = NETWORK_MAP_VIEWS['latin-america']
    const paintOf = (flat: boolean): Paint => {
      const canvas = document.createElement('canvas')
      canvas.width = FRAME.width
      canvas.height = FRAME.height
      return {
        ...(flat ? mapProjector(REGION, FRAME) : globeProjector(REGION, FRAME)),
        context: canvas.getContext('2d') as CanvasRenderingContext2D,
        flat,
        time: 0,
        energy: 0,
        ink: 'black',
        accent: 'black',
        muted: 'black',
        font: '12px sans-serif',
        opacity: 1
      }
    }
    const inked = ({ context }: Paint, x: number, y: number, width: number, height: number) =>
      context.getImageData(x, y, width, height).data.some((value) => value > 0)

    it.each([
      ['map', true],
      ['globe', false]
    ])('leaves no land dot or edge location behind a name on the %s', (_, flat) => {
      const bare = paintOf(flat)
      const inland = NETWORK_MAP_CITIES.filter((city) => ['Manaus', 'Brasília'].includes(city.name))
      const labels = placeLabels(bare, inland, FRAME.width, FRAME.height)
      expect(labels.length).toBeGreaterThan(0)
      drawLand(bare)

      const cleared = paintOf(flat)
      drawLand(cleared, labels)
      drawNodes(cleared, labels)
      for (const label of labels) {
        const box = [label.x, label.y - 6, label.width, 12] as const
        expect(inked(bare, ...box)).toBe(true)
        expect(inked(cleared, ...box)).toBe(false)
      }
      expect(inked(cleared, 0, 0, FRAME.width, FRAME.height)).toBe(true)
    })
  })

  describe('documented examples', () => {
    const rootsOf = (example: Parameters<typeof render>[0]) =>
      render(example).getAllByTestId(TESTID)

    it.each([
      ['Default', Default, 'map'],
      ['Globe', Globe, 'globe']
    ])('draws the %s example in the %s projection', (_, example, projection) => {
      const roots = rootsOf(example)
      expect(roots).toHaveLength(1)
      expect(roots[0]).toHaveAttribute('data-projection', projection)
    })

    it('frames Latin America in the Globe example', () => {
      expect(rootsOf(Globe)[0]).toHaveAttribute('data-region', 'latin-america')
    })

    it('renders the whole density scale in the Densities example', () => {
      expect(rootsOf(Densities).map((root) => root.getAttribute('data-density'))).toEqual([
        'none',
        'low',
        'medium',
        'high'
      ])
    })

    it('renders every fade in the Fades example', () => {
      expect(rootsOf(Fades).map((root) => root.getAttribute('data-fade'))).toEqual([...FADES])
    })

    it('renders every named region in the Regions example', () => {
      const regions = rootsOf(Regions).map((root) => root.getAttribute('data-region'))
      expect(regions).toEqual(Object.keys(NETWORK_MAP_VIEWS))
    })

    it.each([
      ['Cities', Cities],
      ['Traffic', Traffic],
      ['Animated', Animated]
    ])('draws one globe over its region in the %s example', (_, example) => {
      const roots = rootsOf(example)
      expect(roots).toHaveLength(1)
      expect(roots[0]).toHaveAttribute('data-projection', 'globe')
    })

    it('draws the Traffic example over the Atlantic at high density', () => {
      const root = rootsOf(Traffic)[0]
      expect(root).toHaveAttribute('data-region', 'atlantic')
      expect(root).toHaveAttribute('data-density', 'high')
    })

    it('draws the Cities example over the Atlantic', () => {
      expect(rootsOf(Cities)[0]).toHaveAttribute('data-region', 'atlantic')
    })
  })
})
