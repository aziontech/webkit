import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'

import Dialog from '../components/overlay/dialog'
import Drawer from '../components/overlay/drawer'

const PHONE = { width: 390, height: 800 }
const KEYBOARD = 320

class Viewport extends EventTarget {
  height = PHONE.height
  offsetTop = 0
  scale = 1
}

let viewport: Viewport

const keyboard = async (covered: number) => {
  viewport.height = window.innerHeight - covered
  viewport.dispatchEvent(new Event('resize'))
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
}

const settled = (el: Element) =>
  Promise.all(el.getAnimations({ subtree: true }).map((motion) => motion.finished))

const part = (id: string) => document.body.querySelector(`[data-testid="${id}"]`)!

const rows = () => [
  ...Array.from({ length: 30 }, (_, index) => h('p', { key: index }, `Line ${index}`)),
  h('input', { 'aria-label': 'Name', 'data-testid': 'field' })
]

const OVERLAYS = [
  ['dialog', Dialog, {}],
  ['drawer', Drawer, {}],
  ['drawer', Drawer, { side: 'bottom' }]
] as const

beforeEach(async () => {
  await page.viewport(PHONE.width, PHONE.height)
  viewport = new Viewport()
  viewport.height = window.innerHeight
  vi.stubGlobal('visualViewport', viewport)
})

afterEach(() => vi.unstubAllGlobals())

describe('the on-screen keyboard', () => {
  it.each(OVERLAYS)(
    'keeps the field and the footer of a %s on screen',
    async (name, Root, props) => {
      render(() =>
        h(Root as typeof Dialog, { ...props, open: true }, () =>
          h(Root.Content, () => [
            h(Root.Header, () => h(Root.Title, () => 'Rename')),
            h(Root.Body, rows),
            h(Root.Footer, () => h('button', { 'data-testid': 'save' }, 'Save'))
          ])
        )
      )
      const content = part(`${name}-content`) as HTMLElement
      const panel = part(`${name}-content__panel-shell`)
      const field = part('field') as HTMLInputElement
      await vi.waitFor(() => expect(content.contains(document.activeElement)).toBe(true))
      await settled(part(`${name}-content__portal`))
      const resting = panel.getBoundingClientRect()
      expect(Math.round(resting.bottom)).toBe(window.innerHeight)

      field.focus({ preventScroll: true })
      await keyboard(KEYBOARD)
      const visible = window.innerHeight - KEYBOARD
      expect(panel.getBoundingClientRect().bottom).toBeLessThanOrEqual(visible + 1)
      expect(panel.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
      expect(part('save').getBoundingClientRect().bottom).toBeLessThanOrEqual(visible)
      expect(field.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        part('save').getBoundingClientRect().top
      )

      await keyboard(0)
      expect(content.style.getPropertyValue(`--${name}-keyboard-inset`)).toBe('')
      expect(panel.getBoundingClientRect().height).toBeCloseTo(resting.height, 0)
    }
  )
})
