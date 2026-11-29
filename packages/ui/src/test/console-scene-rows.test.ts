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

const ROWS = '[role="row"], [data-slot="settings-row"], [data-testid$="__line"], [data-scene-row]'

const frames = (count: number) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left ? requestAnimationFrame(() => step(left - 1)) : resolve(undefined)
    step(count)
  })

function cutRows(root: HTMLElement): string[] {
  const cut: string[] = []
  for (const scenePage of root.querySelectorAll<HTMLElement>('[data-testid$="-scene__page"]')) {
    const box = scenePage.getBoundingClientRect()
    if (!box.height) continue
    const sides = /inset\(([^)]*)\)/.exec(scenePage.style.clipPath)?.[1].split(' ') ?? []
    const bottom = Number.parseFloat(sides[2] ?? sides[0] ?? '0') || 0
    const scale = scenePage.offsetHeight ? box.height / scenePage.offsetHeight : 1
    const shown = box.bottom - bottom * scale
    for (const row of scenePage.querySelectorAll<HTMLElement>(ROWS)) {
      const rect = row.getBoundingClientRect()
      let limit = shown
      for (let node = row.parentElement; node && node !== scenePage; node = node.parentElement)
        if (getComputedStyle(node).overflowY !== 'visible')
          limit = Math.min(limit, node.getBoundingClientRect().bottom)
      if (rect.height && rect.top < limit - 0.5 && rect.bottom > limit + 0.5)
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
})
