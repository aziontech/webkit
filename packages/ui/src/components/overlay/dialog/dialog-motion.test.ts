import '../../../test/reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { commands, page } from 'vitest/browser'
import { nextTick } from 'vue'

import DialogDefault from '../../../../examples/dialog/default.vue'
import DrawerDefault from '../../../../examples/drawer/default.vue'
import PopoverDefault from '../../../../examples/popover/default.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const settle = async () => {
  await nextTick()
  await frame()
  await frame()
}

const byTestId = (id: string) => document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`)

function longMotion(root: HTMLElement): string[] {
  const animations = root
    .getAnimations({ subtree: true })
    .filter((animation) => Number(animation.effect?.getComputedTiming().duration ?? 0) > 1)
    .map((animation) => (animation as CSSAnimation).animationName ?? 'animation')
  const elements = [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))]
  const transitions = elements
    .filter((element) =>
      getComputedStyle(element)
        .transitionDuration.split(',')
        .some((value) => parseFloat(value) > 0.001)
    )
    .map((element) => element.dataset['testid'] ?? element.tagName)
  return [...animations, ...transitions]
}

describe('Dialog', () => {
  describe('overlay entrance motion under prefers-reduced-motion', () => {
    afterEach(async () => {
      await commands.emulateMedia({ reducedMotion: null })
    })

    it('Dialog opens with no animation or transition longer than 1ms', async () => {
      await commands.emulateMedia({ reducedMotion: 'reduce' })
      render(DialogDefault)
      await settle()
      await fireEvent.click(byTestId('dialog-trigger')!)
      await settle()
      const panel = byTestId('dialog-content')
      expect(panel).not.toBeNull()
      expect(longMotion(panel!.closest('[role="dialog"]') ?? panel!)).toEqual([])
    })

    it('Drawer opens with no animation or transition longer than 1ms', async () => {
      await commands.emulateMedia({ reducedMotion: 'reduce' })
      render(DrawerDefault)
      await settle()
      await fireEvent.click(byTestId('drawer-trigger')!)
      await settle()
      const panel = byTestId('drawer-content')
      expect(panel).not.toBeNull()
      expect(longMotion(panel!)).toEqual([])
    })

    it('Popover opens with no animation or transition longer than 1ms', async () => {
      await commands.emulateMedia({ reducedMotion: 'reduce' })
      render(PopoverDefault)
      await settle()
      await fireEvent.click(byTestId('popover-trigger')!.querySelector('button')!)
      await settle()
      const panel = byTestId('popover-content')
      expect(panel).not.toBeNull()
      expect(longMotion(panel!)).toEqual([])
    })
  })

  describe('on a phone (styled)', () => {
    afterEach(async () => {
      await commands.emulateMedia({ reducedMotion: null })
      await page.viewport(414, 896)
    })

    it('stays a bottom sheet sized to its content below sm', async () => {
      await commands.emulateMedia({ reducedMotion: 'reduce' })
      await page.viewport(390, 844)
      render(DialogDefault)
      await settle()
      await fireEvent.click(byTestId('dialog-trigger')!)
      await settle()
      const shell = byTestId('dialog-content__panel-shell')!.getBoundingClientRect()
      expect(shell.height).toBeLessThan(844 * 0.9 + 1)
      expect(shell.top).toBeGreaterThan(0)
      expect(Math.round(shell.bottom)).toBe(844)
    })
  })

  describe('exit motion (styled)', () => {
    const names = (element: HTMLElement | null) =>
      (element?.getAnimations() ?? []).map((animation) => (animation as CSSAnimation).animationName)

    const closeWithEscape = async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await nextTick()
    }

    it('Dialog scales its panel and fades its backdrop out before it unmounts', async () => {
      await page.viewport(1280, 900)
      render(DialogDefault)
      await settle()
      await fireEvent.click(byTestId('dialog-trigger')!)
      await settle()
      expect(names(byTestId('dialog-content__panel-shell'))).toContain('popupScaleIn')
      await closeWithEscape()
      expect(names(byTestId('dialog-content__panel-shell'))).toEqual(['popupScaleOut'])
      expect(names(byTestId('dialog-content__backdrop'))).toEqual(['fadeOut'])
    })

    it('Drawer slides its panel and fades its backdrop out before it unmounts', async () => {
      await page.viewport(1280, 900)
      render(DrawerDefault)
      await settle()
      await fireEvent.click(byTestId('drawer-trigger')!)
      await settle()
      await vi.waitFor(() =>
        expect(getComputedStyle(byTestId('drawer-content__backdrop')!).opacity).toBe('1')
      )
      await closeWithEscape()
      expect(names(byTestId('drawer-content'))).toEqual(['slideOutEnd'])
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const backdrop = byTestId('drawer-content__backdrop')
      expect(backdrop?.getAttribute('data-state')).toBe('closed')
      expect(
        (backdrop?.getAnimations() ?? []).map(
          (animation) => (animation as CSSTransition).transitionProperty
        )
      ).toEqual(['opacity'])
    })
  })
})
