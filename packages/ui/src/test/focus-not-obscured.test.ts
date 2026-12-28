import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, inject, it, onTestFinished, vi } from 'vitest'
import { page } from 'vitest/browser'
import type { Component } from 'vue'
import { nextTick } from 'vue'

import { coverOf, obscuredStops } from './obscured-focus'
import { mountToastRegion } from './toast-region'

const blocks = import.meta.glob<{ default: Component }>([
  '../../blocks/**/*.vue',
  '!../../blocks/**/parts/**'
])

const FLOATING_PANELS: Record<string, string> = {
  toast__: 'a toast leaves by itself or with its close button',
  'upload-progress': 'the transfers panel folds and closes with its own buttons'
}

const isFloatingPanel = (under: string) =>
  Object.keys(FLOATING_PANELS).some((id) => under.includes(`[${id}`))

const shell = () => {
  const host = document.createElement('div')
  host.className = 'flex min-h-dvh flex-col'
  document.body.append(host)
  onTestFinished(() => host.remove())
  return host
}

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

afterEach(async () => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
  vi.restoreAllMocks()
  await page.viewport(414, 896)
})

describe('the focus cover probe', () => {
  const mount = (html: string) => {
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.append(host)
    onTestFinished(() => host.remove())
    return host
  }

  it('finds a control wholly under a fixed bar, and passes one that still shows', () => {
    const host = mount(
      `<button style="position:absolute;top:10px;left:10px;width:80px;height:24px">Hidden</button>
       <button style="position:absolute;top:30px;left:200px;width:80px;height:40px">Shown</button>
       <div data-testid="bar" style="position:fixed;inset:0 0 auto 0;height:40px;background:white"></div>`
    )
    const [hidden, shown] = Array.from(host.querySelectorAll('button'))
    expect(coverOf(hidden!)?.getAttribute('data-testid')).toBe('bar')
    expect(coverOf(shown!)).toBeNull()
  })
})

for (const [width, height] of [
  [1280, 720],
  [390, 844]
] as const)
  describe.skipIf(inject('phoneOnly') && width > 390)(
    `no pinned bar hides the focused control at ${width} by ${height} (WCAG 2.4.11)`,
    () => {
      it.each(Object.keys(blocks).map((file) => [file.replace('../../blocks/', '')]))(
        '%s',
        { timeout: 60_000 },
        async (file) => {
          vi.spyOn(console, 'warn').mockImplementation(() => {})
          await page.viewport(width, height)
          const mod = await blocks[`../../blocks/${file}`]!()
          onTestFinished(mountToastRegion())
          render(mod.default, { container: shell() })
          await nextTick()
          await frame()
          await frame()
          const stops = await obscuredStops(document.body)
          expect(stops.filter((stop) => !isFloatingPanel(stop.under))).toEqual([])
        }
      )
    }
  )
