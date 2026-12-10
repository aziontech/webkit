import './reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import SelectWithFooter from './select-footer-item.fixture.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

describe('Select footer item', () => {
  it('draws the leading icon of an item in the footer slot', async () => {
    const view = render(SelectWithFooter)
    await nextTick()
    await fireEvent.click(view.container.querySelector<HTMLElement>('[role="combobox"]')!)
    await frame()
    await frame()
    const footer = document.body.querySelector<HTMLElement>('[data-testid$="__footer"]')!
    const leading = footer.querySelector<HTMLElement>('[data-leading]')!
    expect(getComputedStyle(leading).display).toBe('flex')
    expect(leading.getBoundingClientRect().width).toBeGreaterThan(0)
  })
})
