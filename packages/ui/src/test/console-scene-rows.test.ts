import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'

import ConsoleApplicationBand from '../../examples/assets-console-application-scene/band.vue'
import ConsoleApplicationDefault from '../../examples/assets-console-application-scene/default.vue'
import ConsoleTraceShowcase from '../../examples/assets-console-trace-scene/console-showcase-section.vue'
import ConsoleTraceDefault from '../../examples/assets-console-trace-scene/default.vue'
import ConsoleTraceScene from '../assets/scenes/console-trace/console-trace-scene.vue'
import { parkPointerForTest } from './park-pointer'

const ROWS = '[role="row"], [data-slot="settings-row"], [data-testid$="__line"], [data-scene-row]'

const frames = (count: number) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left ? requestAnimationFrame(() => step(left - 1)) : resolve(undefined)
    step(count)
  })

function hiddenBand(scenePage: HTMLElement): [number, number] {
  const box = scenePage.getBoundingClientRect()
  const scale = scenePage.offsetHeight ? box.height / scenePage.offsetHeight : 1
  const clip = scenePage.style.clipPath
  const notch =
    /polygon\(0(?:px)? 0(?:px)?, 100% 0(?:px)?, 100% ([\d.]+)px, 0(?:px)? [\d.]+px, 0(?:px)? ([\d.]+)px/.exec(
      clip
    )
  if (notch)
    return [
      box.top + Number.parseFloat(notch[1]!) * scale,
      box.top + Number.parseFloat(notch[2]!) * scale
    ]
  const sides = /inset\(([^)]*)\)/.exec(clip)?.[1].split(' ') ?? []
  const bottom = Number.parseFloat(sides[2] ?? sides[0] ?? '0') || 0
  return [box.bottom - bottom * scale, Number.POSITIVE_INFINITY]
}

function cutRows(root: HTMLElement): string[] {
  const cut: string[] = []
  for (const scenePage of root.querySelectorAll<HTMLElement>('[data-testid$="-scene__page"]')) {
    const box = scenePage.getBoundingClientRect()
    if (!box.height) continue
    const [hiddenTop] = hiddenBand(scenePage)
    for (const row of scenePage.querySelectorAll<HTMLElement>(ROWS)) {
      const rect = row.getBoundingClientRect()
      if (!rect.height || rect.top >= hiddenTop - 0.5) continue
      let limit = Math.min(box.bottom, hiddenTop)
      for (let node = row.parentElement; node && node !== scenePage; node = node.parentElement)
        if (getComputedStyle(node).overflowY !== 'visible')
          limit = Math.min(limit, node.getBoundingClientRect().bottom)
      if (rect.top < limit - 0.5 && rect.bottom > limit + 0.5)
        cut.push(row.textContent?.trim().slice(0, 40) ?? '')
    }
  }
  return cut
}

describe('console scenes end on a row (styled)', () => {
  afterEach(async () => {
    await page.viewport(414, 896)
  })

  it.each([
    ['application band', ConsoleApplicationBand],
    ['application default', ConsoleApplicationDefault],
    ['trace default', ConsoleTraceDefault],
    ['trace console panel', ConsoleTraceShowcase]
  ])('cuts no row in half on a 390px phone: %s', async (_name, example) => {
    await page.viewport(390, 844)
    const { container } = render(example)
    await frames(30)
    expect(cutRows(container as HTMLElement)).toEqual([])
  })

  it.each(['trace', 'logs', 'path'])(
    'cuts no row in half on the %s document at 320px',
    async (tab) => {
      await page.viewport(320, 700)
      const { container } = render(() =>
        h('div', { style: 'width: 300px' }, [h(ConsoleTraceScene, { tab, animated: false })])
      )
      await frames(30)
      expect(cutRows(container as HTMLElement)).toEqual([])
    }
  )
  it('keeps the save bar painted while it hides a cut row at tablet width', async () => {
    await page.viewport(768, 1024)
    await parkPointerForTest()
    const { container } = render(ConsoleApplicationBand)
    const barOf = () => container.querySelector<HTMLElement>('[data-testid$="-scene__save-bar"]')
    await expect.poll(barOf, { timeout: 8000 }).not.toBeNull()
    await frames(60)
    expect(cutRows(container as HTMLElement)).toEqual([])
    const bar = barOf() as HTMLElement
    const scenePage = bar.closest<HTMLElement>('[data-testid$="-scene__page"]') as HTMLElement
    const [hiddenTop, hiddenBottom] = hiddenBand(scenePage)
    const rect = bar.getBoundingClientRect()
    expect(rect.height).toBeGreaterThan(0)
    expect(rect.top >= hiddenBottom - 0.5 || rect.bottom <= hiddenTop + 0.5).toBe(true)
  })
})
