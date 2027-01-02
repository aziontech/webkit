import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { nextTick } from 'vue'

import { sampleMethods, samplePromos } from '../../../../blocks/state/state-first-use/sample'
import StateFirstUse from '../../../../blocks/state/state-first-use/state-first-use.vue'
import StateFormValidation from '../../../../blocks/state/state-form-validation/state-form-validation.vue'
import StatePageSkeleton from '../../../../blocks/state/state-page-skeleton/state-page-skeleton.vue'
import SessionHome from '../../../../blocks/state/state-page-skeleton/variants/session-home.vue'

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 400))
}

const bottomOf = (selector: string) =>
  document.querySelector(selector)?.getBoundingClientRect().bottom ?? Number.NaN

afterEach(async () => {
  cleanup()
  document.body.style.margin = ''
  await page.viewport(414, 896)
})

describe('state skeletons keep the footprint of the screen they stand in for', () => {
  it('state-page-skeleton: the list panels start their headings and rows on one edge', async () => {
    await page.viewport(390, 844)
    const view = render(StatePageSkeleton)
    await settle()
    const lists = [...view.container.querySelectorAll<HTMLElement>('[data-slot="item-list"]')]
    expect(lists).toHaveLength(4)
    const start = (el: Element) => Math.round(el.getBoundingClientRect().left)
    const heads = lists.map((list) =>
      start(list.parentElement!.previousElementSibling!.children[0]!)
    )
    const rows = lists.map((list) => start(list.querySelector('[data-testid="skeleton"]')!))
    expect(new Set(heads)).toEqual(new Set([start(lists[0]!)]))
    expect(new Set(rows).size).toBe(1)
  })

  it.each([
    [1280, 900],
    [390, 844]
  ])(
    'state-form-validation at %ipx: the actions do not move when the fields arrive',
    async (width, height) => {
      await page.viewport(width, height)
      document.body.style.margin = '0'
      const view = render(StateFormValidation, { props: { loading: true } })
      await settle()
      const loadingBottom = bottomOf('form [type="submit"]')
      await view.rerender({ loading: false })
      await settle()
      const loadedBottom = bottomOf('form [type="submit"]')
      expect(Math.abs(loadedBottom - loadingBottom)).toBeLessThanOrEqual(4)
    }
  )

  it.each([
    [1280, 900],
    [768, 900],
    [390, 844]
  ])(
    'state-first-use at %ipx: the cards keep their height when the methods load',
    async (width, height) => {
      await page.viewport(width, height)
      document.body.style.margin = '0'
      const view = render(StateFirstUse, {
        props: { loading: true, methods: sampleMethods, promos: samplePromos }
      })
      await settle()
      const root = () => view.container.firstElementChild
      const cards = () =>
        Array.from(view.container.querySelectorAll('[data-testid="card"]')).map((card) =>
          Math.round(card.getBoundingClientRect().height)
        )
      const loadingCards = cards()
      const loadingHeight = root()?.getBoundingClientRect().height ?? 0
      await view.rerender({ loading: false })
      await settle()
      const loadedHeight = root()?.getBoundingClientRect().height ?? 0
      expect(loadingHeight).toBeGreaterThan(0)
      expect(Math.abs(loadedHeight - loadingHeight)).toBeLessThanOrEqual(2)
      expect(cards()).toEqual(loadingCards)
    }
  )

  it.each([
    [390, 844],
    [768, 900],
    [1280, 900]
  ])(
    'state-page-skeleton SessionHome at %ipx: the title band starts below the header',
    async (width, height) => {
      await page.viewport(width, height)
      document.body.style.margin = '0'
      const view = render(SessionHome)
      await settle()
      const shell = view.container.querySelector('[data-block="state/state-page-skeleton"]')
      const header = shell?.firstElementChild
      const wire = shell?.querySelector(
        '[data-block="state/state-page-skeleton"] > [aria-hidden="true"]'
      )
      expect(header).toBeTruthy()
      expect(wire).toBeTruthy()
      expect(wire!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        header!.getBoundingClientRect().bottom - 1
      )
    }
  )
})
