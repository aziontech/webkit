import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { nextTick } from 'vue'

import Default from '../../../../examples/transfer-list/default.vue'
import Disabled from '../../../../examples/transfer-list/disabled.vue'
import LoadMore from '../../../../examples/transfer-list/load-more.vue'
import { parkPointerForTest } from '../../../test/park-pointer'

const glyph = (control: string) => {
  const icon = document.querySelector<HTMLElement>(
    `[data-testid="transfer-list-controls__${control}"] i`
  )
  const style = icon ? getComputedStyle(icon) : null
  return { rotate: style?.rotate, scale: style?.scale }
}

const point = async (width: number, dir: 'ltr' | 'rtl') => {
  await page.viewport(width, 900)
  document.documentElement.setAttribute('dir', dir)
  const view = render(Default)
  await nextTick()
  const result = {
    toTarget: glyph('move-to-target'),
    allToSource: glyph('move-all-to-source')
  }
  view.unmount()
  return result
}

afterEach(() => {
  document.documentElement.removeAttribute('dir')
})

describe('TransferList', () => {
  it('keeps the Load more row inside the one frame of its panel (styled)', async () => {
    await page.viewport(390, 900)
    const view = render(LoadMore)
    await nextTick()
    const panel = view.getByTestId('transfer-list-source__panel')
    const list = view.getByTestId('transfer-list-source__list')
    const foot = panel.querySelector<HTMLElement>('[data-slot="list-state-load-more"]')
    expect(foot).not.toBeNull()
    expect(getComputedStyle(list).borderBottomWidth).toBe('0px')
    expect(parseFloat(getComputedStyle(panel).borderBottomWidth)).toBeGreaterThan(0)
    expect(foot!.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      panel.getBoundingClientRect().bottom
    )
  })

  it('keeps the selected fill under the pointer, and shows no hover fill while disabled (styled)', async () => {
    await page.viewport(1280, 900)
    await parkPointerForTest()
    const view = render(Default)
    const options = view.getAllByTestId('transfer-list-source__option')
    const selected = options[0]!
    const plain = options[1]!
    const fill = (el: HTMLElement) => getComputedStyle(el).backgroundColor
    await userEvent.click(selected)
    expect(selected.getAttribute('aria-selected')).toBe('true')
    await userEvent.hover(plain)
    const selectedFill = fill(selected)
    expect(fill(plain)).not.toBe('rgba(0, 0, 0, 0)')
    expect(fill(plain)).not.toBe(selectedFill)
    await userEvent.hover(selected)
    expect(fill(selected)).toBe(selectedFill)
    view.unmount()
    const locked = render(Disabled).getAllByTestId('transfer-list-source__option')[0]!
    await userEvent.hover(locked, { force: true })
    expect(locked.matches(':hover')).toBe(true)
    expect(fill(locked)).toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(locked).cursor).toBe('not-allowed')
  })

  describe('controls (styled)', () => {
    it('point the arrows at the target list side by side, mirrored in right-to-left', async () => {
      const ltr = await point(1280, 'ltr')
      expect(ltr.toTarget).toEqual({ rotate: 'none', scale: 'none' })
      const rtl = await point(1280, 'rtl')
      expect(rtl.toTarget).toEqual({ rotate: 'none', scale: '-1 1' })
      expect(rtl.allToSource).toEqual({ rotate: 'none', scale: '-1 1' })
    })

    it('point the arrows down and up when the lists stack, in both reading directions', async () => {
      const ltr = await point(390, 'ltr')
      expect(ltr.toTarget).toEqual({ rotate: '90deg', scale: 'none' })
      const rtl = await point(390, 'rtl')
      expect(rtl.toTarget).toEqual({ rotate: '-90deg', scale: '-1 1' })
      expect(rtl.allToSource).toEqual({ rotate: '-90deg', scale: '-1 1' })
    })
  })
})
