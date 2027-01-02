import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { type Component, defineComponent, h } from 'vue'

import InputReadonly from '../../examples/input/readonly.vue'
import Sizes from '../../examples/input-group/sizes.vue'
import WithAll from '../../examples/input-group/with-all.vue'
import WithButton from '../../examples/input-group/with-button.vue'
import WithCopyButton from '../../examples/input-group/with-copy-button.vue'
import WithSelect from '../../examples/input-group/with-select.vue'
import PasswordMonospace from '../../examples/password-input/monospace.vue'
import PhoneDefault from '../../examples/phone-input/default.vue'
import PhoneInput from '../components/input/phone-input/phone-input.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const atWidth = async (width: number): Promise<void> => {
  await page.viewport(width, 900)
  await vi.waitFor(() => expect(window.innerWidth).toBe(width))
  await frame()
}

afterEach(async () => {
  await page.viewport(1280, 800)
})

const PhoneSizes = defineComponent({
  setup: () => () =>
    h('div', { class: 'flex flex-col gap-(--spacing-md)' }, [
      h(PhoneInput, { size: 'small', 'aria-label': 'Small' }),
      h(PhoneInput, { size: 'medium', 'aria-label': 'Medium' }),
      h(PhoneInput, { size: 'large', 'aria-label': 'Large' })
    ])
})

const offset = (example: Component) =>
  defineComponent({
    setup: () => () =>
      h('div', { style: 'padding-top: 0.8px; padding-inline: 1.4px; max-width: 22rem' }, [
        h(example)
      ])
  })

const painted = (el: Element): boolean => {
  const style = getComputedStyle(el)
  const [, , , alpha = '1'] = style.backgroundColor.match(/[\d.]+/g) ?? []
  return style.backgroundColor !== 'transparent' && Number(alpha) > 0
}

const coveredEdges = (group: HTMLElement): string[] => {
  const outer = group.getBoundingClientRect()
  const border = parseFloat(getComputedStyle(group).borderTopWidth)
  const found: string[] = []
  for (const el of group.querySelectorAll('*')) {
    if (!painted(el)) continue
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) continue
    const style = getComputedStyle(el)
    const clipped = style.backgroundClip === 'padding-box'
    const top = rect.top + (clipped ? parseFloat(style.borderTopWidth) : 0)
    const bottom = rect.bottom - (clipped ? parseFloat(style.borderBottomWidth) : 0)
    const name = el.getAttribute('data-testid') ?? el.tagName.toLowerCase()
    if (top < outer.top + border - 0.01) found.push(`${name} covers the top border`)
    if (bottom > outer.bottom - border + 0.01) found.push(`${name} covers the bottom border`)
  }
  return found
}

const examples: [string, Component][] = [
  ['PhoneInput default', PhoneDefault],
  ['PhoneInput sizes', PhoneSizes],
  ['InputGroup with a select', WithSelect],
  ['InputGroup with a button', WithButton],
  ['InputGroup with every part', WithAll],
  ['InputGroup sizes', Sizes]
]

describe('InputGroup keeps its own border on every side', () => {
  describe.each([320, 390, 768, 1280])('at %i px', (width) => {
    it.each(examples)('%s: no control inside paints over the border', async (_name, example) => {
      await atWidth(width)
      const view = render(offset(example))
      await frame()
      const groups = [...view.container.querySelectorAll<HTMLElement>('[role="group"]')]
      expect(groups.length).toBeGreaterThan(0)
      for (const group of groups) {
        expect(group.getBoundingClientRect().height).toBeGreaterThan(0)
        expect(coveredEdges(group)).toEqual([])
      }
    })
  })
})

const iconCells: [string, Component][] = [
  ['InputGroup with a copy button', WithCopyButton],
  ['Input read-only with a copy button', InputReadonly],
  ['PasswordInput monospace with reveal and copy', PasswordMonospace]
]

describe('InputGroup icon cells are squares as tall as the inside of the frame', () => {
  describe.each([390, 1280])('at %i px', (width) => {
    it.each(iconCells)('%s', async (_name, example) => {
      await atWidth(width)
      const view = render(offset(example))
      await frame()
      const group = view.container.querySelector<HTMLElement>('[data-slot=input-group]')!
      const outer = group.getBoundingClientRect()
      const inner = { top: outer.top + 1, bottom: outer.bottom - 1, end: outer.right - 1 }
      const buttons = [...group.querySelectorAll<HTMLElement>('[data-slot=icon-button]')]
      expect(buttons.length).toBeGreaterThan(0)
      for (const button of buttons) {
        const rect = button.getBoundingClientRect()
        expect(rect.height).toBeCloseTo(inner.bottom - inner.top, 1)
        expect(rect.width).toBeCloseTo(rect.height, 1)
        expect(rect.top).toBeCloseTo(inner.top, 1)
      }
      const last = buttons.at(-1)!
      expect(last.getBoundingClientRect().right).toBeCloseTo(inner.end, 1)
      expect(getComputedStyle(last).borderEndEndRadius).not.toBe('0px')
      for (const button of buttons.slice(0, -1)) {
        const rect = button.getBoundingClientRect()
        const next = buttons[buttons.indexOf(button) + 1]!.getBoundingClientRect()
        expect(next.left - rect.right).toBeCloseTo(1, 1)
        expect(getComputedStyle(button).borderEndEndRadius).toBe('0px')
      }
    })
  })
})
