import { render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'

import Assets from '../../../../examples/illustration/assets.vue'
import Default from '../../../../examples/illustration/default.vue'
import Labeled from '../../../../examples/illustration/labeled.vue'
import Placeholder from '../../../../examples/illustration/placeholder.vue'
import { illustrationFrame } from '../../../assets/illustrations/frames'
import { illustrationLabels } from '../../../assets/illustrations/labels'
import {
  illustrationPalette,
  normalizeIllustrationColor
} from '../../../assets/illustrations/palette'
import {
  illustrationAssetNames,
  loadIllustrationPlaceholder,
  resolveIllustrationAsset,
  resolveIllustrationAssetName
} from '../../../assets/illustrations/registry'
import { loadIllustrationScene } from '../../../assets/illustrations/scene'
import { expectNoA11yViolations } from '../../../test/axe'
import Illustration from './illustration.vue'

const at = (view: ReturnType<typeof render>) => within(view.container as HTMLElement)

const root = (view: ReturnType<typeof render>, testId = 'illustration') =>
  at(view).findByTestId(testId, {}, { timeout: 3000 })

const urlOf = async (name: string) => (await resolveIllustrationAsset(name)!()).default

const placeholderUrl = async () => (await loadIllustrationPlaceholder()).default

const drawnCount = (el: globalThis.Element) => el.querySelectorAll('*').length

const drawnNodes = (nodes: globalThis.Node[]) =>
  nodes.reduce(
    (count, node) => (node instanceof globalThis.Element ? count + 1 + drawnCount(node) : count),
    0
  )

const countOf = async (url: string) => drawnNodes((await loadIllustrationScene(url)).draw('x'))

const sceneOf = async (name: string) => countOf(await urlOf(name))

const placeholderScene = async () => countOf(await placeholderUrl())

const drawsScene = async (view: ReturnType<typeof render>, expected: number) =>
  waitFor(async () => expect(drawnCount(await root(view))).toBe(expected))

const fills = (el: globalThis.Element, selector: string) =>
  [...el.querySelectorAll(selector)].map((node) => globalThis.getComputedStyle(node).fill)

const themed = (style: string, name: string) =>
  render({
    components: { Illustration },
    template: `<div style="${style}"><Illustration name="${name}" /></div>`
  })

const drawnFixture = async (style: string, body: string) => {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4">${body}</svg>`
  const scene = await loadIllustrationScene(`data:image/svg+xml,${encodeURIComponent(markup)}`)
  const view = render({ template: `<svg data-testid="fixture" style="${style}" />` })
  const host = await at(view).findByTestId('fixture')
  host.append(...scene.draw('fixture'))
  return host
}

const UNPAINTED = 'mask, clipPath, filter'

const shippedDrawings = Object.keys(import.meta.glob('../../../assets/illustrations/*.svg'))
  .map((path) =>
    path
      .split('/')
      .pop()!
      .replace(/\.svg$/, '')
  )
  .filter((name) => name !== 'placeholder')
  .sort()

describe('Illustration', () => {
  it('renders the story with the derived testid', async () => {
    expect(await root(render(Default))).toBeTruthy()
  })

  it('lets a consumer-supplied data-testid win over the derived fallback', async () => {
    const view = render(Illustration, {
      props: { name: 'runtime' },
      attrs: { 'data-testid': 'hero-art' }
    })
    expect(await root(view, 'hero-art')).toBeTruthy()
    expect(at(view).queryByTestId('illustration')).toBeNull()
  })

  it('forwards consumer attributes and merges the consumer class onto the root', async () => {
    const view = render(Illustration, {
      props: { name: 'runtime' },
      attrs: { class: 'max-w-md', id: 'hero-art' }
    })
    const el = await root(view)
    expect(el.id).toBe('hero-art')
    expect(el.classList.contains('max-w-md')).toBe(true)
    expect(el.classList.contains('w-full')).toBe(true)
  })

  it.each(illustrationAssetNames)('renders the registered scene %s', async (name) => {
    const view = render(Illustration, { props: { name } })
    const scene = await loadIllustrationScene(await urlOf(name))
    await drawsScene(view, drawnNodes(scene.draw('x')))
    const el = await root(view)
    expect(el.tagName).toBe('svg')
    expect(el.getAttribute('viewBox')).toBe(scene.viewBox)
  })

  it.each(illustrationAssetNames)(
    'gives every colour %s draws with a palette entry',
    async (name) => {
      const markup = await (await globalThis.fetch(await urlOf(name))).text()
      const svg = new globalThis.DOMParser().parseFromString(markup, 'image/svg+xml')
      const unlisted = new Set<string>()
      for (const node of svg.querySelectorAll('*')) {
        if (node.closest(UNPAINTED)) continue
        for (const paint of ['fill', 'stroke', 'stop-color']) {
          const value = node.getAttribute(paint)
          if (!value || value === 'none' || value.startsWith('url(')) continue
          const color = normalizeIllustrationColor(value)
          if (!(color in illustrationPalette)) unlisted.add(color)
        }
      }
      expect([...unlisted]).toEqual([])
    }
  )

  it.each(['quick-start-with-templates', 'ai-gateway-horizontal-hub'])(
    'keeps the text of %s on its drawn anchors on a right-to-left page',
    async (name) => {
      const view = render({
        components: { Illustration },
        template: `<div dir="rtl"><Illustration name="${name}" /></div>`
      })
      await drawsScene(view, await sceneOf(name))
      const el = await root(view)
      expect(globalThis.getComputedStyle(el).direction).toBe('ltr')
      const texts = [...el.querySelectorAll<globalThis.SVGTextElement>('text[x]')].filter(
        (text) => !text.closest('[text-anchor]') && text.textContent?.trim()
      )
      expect(texts.length).toBeGreaterThan(0)
      for (const text of texts) {
        expect(text.getBBox().x, text.textContent ?? '').toBeGreaterThanOrEqual(
          Number.parseFloat(text.getAttribute('x') ?? '0') - 0.5
        )
      }
    }
  )

  it('paints the scene from the illustration roles of the subtree it renders in', async () => {
    const view = themed(
      '--illustration-surface: rgb(1, 2, 3); --illustration-ink: rgb(4, 5, 6)',
      'runtime'
    )
    await drawsScene(view, await sceneOf('runtime'))
    const painted = fills(await root(view), 'path, rect')
    expect(painted).toContain('rgb(1, 2, 3)')
    expect(painted).toContain('rgb(4, 5, 6)')
    expect(painted).not.toContain('rgb(10, 10, 10)')
  })

  it('falls back to the colours the scene was drawn with when no theme is loaded', async () => {
    const view = render(Illustration, { props: { name: 'runtime' } })
    await drawsScene(view, await sceneOf('runtime'))
    expect(fills(await root(view), 'path, rect')).toContain('rgb(10, 10, 10)')
  })

  it('keeps a translucent ground colour as a drop shadow', async () => {
    const host = await drawnFixture(
      '--illustration-ground: rgb(7, 8, 9)',
      '<rect width="4" height="4" fill="#000000" fill-opacity="0.1"/><rect width="2" height="2" fill="#000000"/>'
    )
    expect(fills(host, '[fill-opacity]')).toEqual(['rgb(0, 0, 0)'])
    expect(fills(host, 'rect:not([fill-opacity])')).toEqual(['rgb(7, 8, 9)'])
  })

  it('paints a gradient stop that relies on the default black as ground', async () => {
    const host = await drawnFixture(
      '--illustration-ground: rgb(7, 8, 9)',
      '<linearGradient id="g"><stop offset="0"/></linearGradient><rect width="4" height="4" fill="url(#g)"/>'
    )
    const stops = [...host.querySelectorAll('stop')].map(
      (stop) => globalThis.getComputedStyle(stop).stopColor
    )
    expect(stops).toEqual(['rgb(7, 8, 9)'])
  })

  it('paints a danger badge with the danger fill, so its label reads in either theme', async () => {
    const host = await drawnFixture(
      '--illustration-danger-surface: rgb(7, 8, 9); --illustration-danger: rgb(1, 2, 3)',
      '<rect width="4" height="4" fill="#5B0B0B"/><path d="M0 0h1v1z" fill="#ED7878"/>'
    )
    expect(fills(host, 'rect')).toEqual(['rgb(7, 8, 9)'])
    expect(fills(host, 'path')).toEqual(['rgb(1, 2, 3)'])
  })

  it('paints a status mark with the mark token and keeps the label ink on a status fill', async () => {
    const host = await drawnFixture(
      '--success-mark: rgb(1, 2, 3); --illustration-success: rgb(4, 5, 6)',
      '<circle r="1" fill="#52E086"/><path d="M0 0h1" stroke="#52E086"/><g><rect width="4" height="4" fill="#0A2916"/><path class="label" d="M0 0h1v1z" fill="#52E086"/></g><text class="label" fill="#52E086">ok</text>'
    )
    expect(fills(host, 'circle')).toEqual(['rgb(1, 2, 3)'])
    expect(globalThis.getComputedStyle(host.querySelector('path')!).stroke).toBe('rgb(1, 2, 3)')
    expect(fills(host, '.label')).toEqual(['rgb(4, 5, 6)', 'rgb(4, 5, 6)'])
  })

  it('fades the ai-gateway floor with a mask instead of a black overlay', async () => {
    const scene = await loadIllustrationScene(await urlOf('ai-gateway'))
    const host = globalThis.document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    host.append(...scene.draw('floor'))
    expect(host.querySelector('mask rect[fill^="url("]')).not.toBeNull()
    const overlays = [...host.querySelectorAll('rect')].filter(
      (rect) => !rect.closest('mask') && rect.getAttribute('height') === '160'
    )
    expect(overlays).toEqual([])
  })

  it('never repaints a mask', async () => {
    const host = await drawnFixture(
      '--illustration-highlight: rgb(7, 8, 9)',
      '<mask id="m" fill="white"><rect width="4" height="4" fill="#FFFFFF"/></mask><rect width="4" height="4" fill="#FFFFFF" mask="url(#m)"/>'
    )
    expect(fills(host, 'mask, mask *')).not.toContain('rgb(7, 8, 9)')
    expect(fills(host, 'rect:not(mask *)')).toEqual(['rgb(7, 8, 9)'])
  })

  it.each([
    'dns-protection',
    'edge-dns-nearest-answer',
    'global-network',
    'media-streaming-viewer-dot-map',
    'preview'
  ])('keeps the dotted scene %s under 400 drawn nodes', async (name) => {
    expect(await sceneOf(name)).toBeLessThan(400)
  })

  it.each(illustrationAssetNames)('draws the scene %s to fill its frame', async (name) => {
    const scene = await loadIllustrationScene(await urlOf(name))
    const host = globalThis.document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    host.setAttribute('viewBox', scene.viewBox)
    host.style.width = '592px'
    globalThis.document.body.append(host)
    host.append(...scene.draw('fill'))
    const drawn = host.getBBox()
    host.remove()
    const [, , width, height] = scene.viewBox.split(/[\s,]+/).map(Number)

    expect(Math.max(drawn.width / width, drawn.height / height)).toBeGreaterThan(0.4)
  })

  it.each(illustrationAssetNames)(
    'outlines every box in %s with the corner gradient border, 1.5px at the canvas size, and no drop shadow',
    async (name) => {
      const markup = await (await globalThis.fetch(await urlOf(name))).text()
      const svg = new globalThis.DOMParser().parseFromString(markup, 'image/svg+xml')
      expect(svg.querySelectorAll('filter, [filter]')).toHaveLength(0)
      const host = globalThis.document.importNode(
        svg.documentElement,
        true
      ) as unknown as globalThis.SVGSVGElement
      globalThis.document.body.append(host)
      const borders = [
        ...host.querySelectorAll('[stroke^="url(#"]:not([stroke-dasharray])')
      ].flatMap((node) => {
        const id = node.getAttribute('stroke')!.slice(5, -1)
        const gradient = host.querySelector(`linearGradient[id="${id}"]`)
        return gradient ? [{ node: node as globalThis.SVGGraphicsElement, gradient }] : []
      })
      const profiles = borders.map(({ node, gradient }) => {
        const scale = Math.hypot(node.getScreenCTM()!.a, node.getScreenCTM()!.b)
        const box = node.getBBox()
        const side = Math.max(box.width, box.height) * scale
        const primary = gradient.querySelector('stop')!.getAttribute('stop-color') !== 'white'
        const stops = [...gradient.querySelectorAll('stop')]
          .map(
            (stop) =>
              `${Number(stop.getAttribute('offset') ?? 0)}@${Number(stop.getAttribute('stop-opacity') ?? 1)}`
          )
          .join(' ')
        const width = Math.round(Number(node.getAttribute('stroke-width')) * scale * 10) / 10
        const opacity = Number(node.getAttribute('stroke-opacity') ?? 1)
        const expected = primary
          ? { stops: '0@1 0.548@0.1 0.817@0.1 1@1', opacity: 1 }
          : side >= 120
            ? { stops: '0@1 0.548@0.5 0.817@0.5 1@1', opacity: 0.2 }
            : { stops: '0@1 0.548@0.1 0.817@0.1 1@1', opacity: 0.1 }
        return {
          kind: primary ? 'primary' : side >= 120 ? 'panel' : 'tile',
          actual: { stops, opacity, width },
          expected: { ...expected, width: 1.5 }
        }
      })
      host.remove()
      for (const { kind, actual, expected } of profiles)
        expect({ kind, ...actual }).toEqual({ kind, ...expected })
    }
  )

  it('scopes every internal id to its own instance', async () => {
    const view = render({
      components: { Illustration },
      template: '<div><Illustration name="runtime" /><Illustration name="runtime" /></div>'
    })
    const expected = await sceneOf('runtime')
    await waitFor(() => {
      const scenes = at(view).getAllByTestId('illustration')
      expect(scenes.map(drawnCount)).toEqual([expected, expected])
    })
    const scenes = at(view).getAllByTestId('illustration')
    const ids = scenes.flatMap((scene) => [...scene.querySelectorAll('[id]')].map((n) => n.id))
    expect(ids.length).toBeGreaterThan(0)
    expect(new Set(ids).size).toBe(ids.length)
    for (const scene of scenes) {
      const own = new Set([...scene.querySelectorAll('[id]')].map((n) => n.id))
      for (const node of scene.querySelectorAll('*')) {
        for (const attribute of node.attributes) {
          for (const match of attribute.value.matchAll(/url\(#([^)]+)\)/g)) {
            expect(own.has(match[1])).toBe(true)
          }
        }
      }
    }
  })

  it.each(['runtime', 'usage-chart', 'ai-gateway'])(
    'gives %s its final box before the scene loads, so nothing below it moves',
    async (name) => {
      const view = render({
        components: { Illustration },
        template: `<div style="width: 400px"><Illustration name="${name}" /></div>`
      })
      const el = view.container.querySelector('[data-testid="illustration"]')!
      expect(el).toBeTruthy()
      expect(drawnCount(el)).toBe(0)
      const before = el.getBoundingClientRect().height
      expect(before).toBeGreaterThan(0)
      await drawsScene(view, await sceneOf(name))
      expect(el.getBoundingClientRect().height).toBeCloseTo(before, 1)
    }
  )

  it.each(illustrationAssetNames)('reserves the canvas %s was drawn on', async (name) => {
    const markup = await (await globalThis.fetch(await urlOf(name))).text()
    const svg = new globalThis.DOMParser().parseFromString(markup, 'image/svg+xml')
    const width = Number(svg.documentElement.getAttribute('width'))
    const height = Number(svg.documentElement.getAttribute('height'))
    const [, , boxWidth, boxHeight] = svg.documentElement
      .getAttribute('viewBox')!
      .split(/[\s,]+/)
      .map(Number)
    const frame = illustrationFrame(name)
    expect(frame.width / frame.height).toBeCloseTo(width / height, 2)
    expect(boxWidth / boxHeight).toBeCloseTo(width / height, 2)
  })

  it('labels only drawings that are registered', () => {
    expect(
      Object.keys(illustrationLabels).filter((name) => !resolveIllustrationAssetName(name))
    ).toEqual([])
  })

  it.each(Object.keys(illustrationLabels))(
    'draws the labelled scene %s flat, with no filled gradient, filter or outlined text',
    async (name) => {
      const markup = await (await globalThis.fetch(await urlOf(name))).text()
      const svg = new globalThis.DOMParser().parseFromString(markup, 'image/svg+xml')
      expect(svg.querySelectorAll('radialGradient, filter, image, [fill^="url("]')).toHaveLength(0)
      expect(svg.querySelectorAll('text').length).toBeGreaterThan(0)
      expect(illustrationLabels[name as keyof typeof illustrationLabels]?.length).toBeGreaterThan(
        20
      )
    }
  )

  it('registers every drawing that ships in the illustration folder, and nothing else', () => {
    expect([...illustrationAssetNames]).toEqual(shippedDrawings)
  })

  it('declares the canvas a tile was drawn on once it loads', async () => {
    const view = render(Illustration, { props: { name: 'usage-chart' } })
    await drawsScene(view, await sceneOf('usage-chart'))
    const el = await root(view)
    expect(el.getAttribute('viewBox')).toBe('0 0 170 128')
    expect(el.getAttribute('width')).toBe('170')
    expect(el.getAttribute('height')).toBe('128')
  })

  it('keeps the 592 by 300 canvas for the placeholder', async () => {
    const view = render(Illustration)
    await drawsScene(view, await placeholderScene())
    const el = await root(view)
    expect(el.getAttribute('width')).toBe('592')
    expect(el.getAttribute('height')).toBe('300')
  })

  it('falls back to the placeholder when name is empty', async () => {
    const view = render(Illustration)
    await drawsScene(view, await placeholderScene())
    expect((await root(view)).getAttribute('data-placeholder')).toBe('true')
  })

  it('renders the placeholder story', async () => {
    await drawsScene(render(Placeholder), await placeholderScene())
  })

  it('warns and falls back to the placeholder for a name that is not registered', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const view = render(Illustration, { props: { name: 'not-a-real-scene' } })
    await drawsScene(view, await placeholderScene())
    expect((await root(view)).getAttribute('data-placeholder')).toBe('true')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('not-a-real-scene'))
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('list_assets'))
    warn.mockRestore()
  })

  it.each([
    'build-databases-from-code',
    'distributed-sql-for-resilient-global-reads',
    'enable-owasp-protection-with-customizable-rules',
    'reputation-intelligence-for-enhanced-protection',
    'saas-platforms',
    'stay-in-control',
    'stream-security-events-for-investigation-and-response',
    'white-gloves-when-it-matters'
  ])('no longer resolves the scene name %s that 6.0 renamed', async (retired) => {
    expect(resolveIllustrationAssetName(retired)).toBeNull()
    expect(resolveIllustrationAsset(retired)).toBeNull()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const view = render(Illustration, { props: { name: retired } })
    await drawsScene(view, await placeholderScene())
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(retired))
    warn.mockRestore()
  })

  it('does not mark a registered scene as a placeholder', async () => {
    const el = await root(render(Illustration, { props: { name: 'runtime' } }))
    expect(el.getAttribute('data-placeholder')).toBeNull()
  })

  it('keeps the placeholder decorative even when an ariaLabel is given', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const el = await root(
      render(Illustration, {
        props: { name: 'not-a-real-scene', ariaLabel: 'A scene nobody drew' }
      })
    )
    expect(el.getAttribute('aria-label')).toBeNull()
    expect(el.getAttribute('role')).toBeNull()
    expect(el.getAttribute('aria-hidden')).toBe('true')
    warn.mockRestore()
  })

  it('replaces the placeholder once a registered name resolves', async () => {
    const view = render(Illustration, { props: { name: '' } })
    await drawsScene(view, await placeholderScene())
    await view.rerender({ name: 'runtime' })
    await drawsScene(view, await sceneOf('runtime'))
    expect((await root(view)).getAttribute('data-placeholder')).toBeNull()
  })

  it('swaps the rendered scene when name changes', async () => {
    const view = render(Illustration, { props: { name: 'runtime' } })
    await drawsScene(view, await sceneOf('runtime'))
    await view.rerender({ name: 'preview' })
    await drawsScene(view, await sceneOf('preview'))
  })

  it('is decorative without an ariaLabel', async () => {
    const el = await root(render(Illustration, { props: { name: 'runtime' } }))
    expect(el.getAttribute('role')).toBeNull()
    expect(el.getAttribute('aria-hidden')).toBe('true')
  })

  it('carries the ariaLabel as the accessible name of an image when one is given', async () => {
    const view = render(Labeled)
    const el = await root(view)
    expect(el.getAttribute('aria-hidden')).toBe('true')
    await waitFor(() => expect(el.getAttribute('role')).toBe('img'))
    expect(el.getAttribute('aria-label')).toBe('An MCP server deployed behind the firewall')
    expect(el.getAttribute('aria-hidden')).toBeNull()
  })

  it('has no a11y violations when decorative', async () => {
    const view = render(Default)
    await root(view)
    await expectNoA11yViolations(view.container)
  })

  it('has no a11y violations when labeled', async () => {
    const view = render(Labeled)
    await root(view)
    await expectNoA11yViolations(view.container)
  })

  it('has no a11y violations showing the placeholder', async () => {
    const view = render(Placeholder)
    await root(view)
    await expectNoA11yViolations(view.container)
  })

  it('has no a11y violations rendering every registered scene', async () => {
    const view = render(Assets)
    await waitFor(() =>
      expect(at(view).getAllByTestId('illustration')).toHaveLength(illustrationAssetNames.length)
    )
    await expectNoA11yViolations(view.container)
  }, 60_000)
})
