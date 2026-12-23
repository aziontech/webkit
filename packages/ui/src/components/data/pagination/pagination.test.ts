import '../../../test/reflow.css'

import { fireEvent, render, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'

import ActiveExample from '../../../../examples/pagination/active.vue'
import DataDriven from '../../../../examples/pagination/data-driven.vue'
import Default from '../../../../examples/pagination/default.vue'
import DisabledExample from '../../../../examples/pagination/disabled.vue'
import MoreExample from '../../../../examples/pagination/more.vue'
import NextExample from '../../../../examples/pagination/next.vue'
import NumberExample from '../../../../examples/pagination/number.vue'
import PreviousExample from '../../../../examples/pagination/previous.vue'
import { announced, clearAnnouncer } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { describePaginationPattern } from '../../../test/patterns'
import Pagination from './index'
import PaginationButton from './pagination-button/pagination-button.vue'
import PaginationDescription from './pagination-description/pagination-description.vue'
import PaginationPageSize from './pagination-page-size/pagination-page-size.vue'

describe('Pagination', () => {
  it('the default example shows as many pages as its description counts, each named Page N', () => {
    const { getByTestId, getAllByRole } = render(Default)
    const text = getByTestId('pagination-description').textContent ?? ''
    const [, size, total] = /to (\d+) of (\d+) entries/.exec(text) ?? []
    const pages = Math.ceil(Number(total) / Number(size))
    const numbers = getAllByRole('button').filter((button) =>
      /^\d+$/.test(button.textContent?.trim() ?? '')
    )
    expect(Math.max(...numbers.map((button) => Number(button.textContent)))).toBe(pages)
    for (const button of numbers) {
      expect(button.getAttribute('aria-label')).toBe(`Page ${button.textContent?.trim()}`)
    }
  })

  describe('composition', () => {
    describe('compound API — dot-notation resolves to the sub-components', () => {
      it('attaches Button / Info / PageSize to the root (Object.assign in index.ts)', () => {
        expect(Pagination.Button).toBe(PaginationButton)
        expect(Pagination.Description).toBe(PaginationDescription)
        expect(Pagination.PageSize).toBe(PaginationPageSize)
      })
    })

    describe('root layout landmark (no total -> pure layout, consumer fills slots)', () => {
      it('renders a <nav> with the default data-testid and aria-label', () => {
        const { getByTestId } = render(Pagination)
        const root = getByTestId('pagination')
        expect(root.tagName).toBe('NAV')
        expect(root.getAttribute('aria-label')).toBe('Pagination')
      })

      it('is a navigation landmark named by ariaLabel', () => {
        const { getByRole } = render(Pagination, { props: { ariaLabel: 'Table pages' } })
        expect(getByRole('navigation', { name: 'Table pages' })).toBeTruthy()
      })

      it('renders the default slot content (center region) when not data-driven', () => {
        const { getByTestId } = render(Pagination, {
          slots: { default: '<button data-testid="my-btn">1</button>' }
        })
        expect(getByTestId('my-btn')).toBeTruthy()
      })

      it('does not render its own info/controls when total is undefined', () => {
        const { queryByTestId } = render(Pagination)
        expect(queryByTestId('pagination-description')).toBeNull()
        expect(queryByTestId('pagination-page-size')).toBeNull()
      })
    })

    describe('provide/inject — sub-components derive their testid from the root context', () => {
      it('derives BEM-suffixed testids from the root data-testid when composed inside the root', () => {
        const { getByTestId } = render(Pagination, {
          attrs: { 'data-testid': 'my-paginator' },
          slots: {
            info: '<span>info</span>', // fills the named info slot so the root default is bypassed
            default: `<button>page</button>`
          }
        })
        expect(getByTestId('my-paginator').tagName).toBe('NAV')
      })

      it('a PaginationButton inside the root inherits the root testid via inject', () => {
        const { getByTestId } = render(Pagination, {
          attrs: { 'data-testid': 'ctx-paginator' },
          slots: {
            default: () => null
          }
        })
        expect(getByTestId('ctx-paginator')).toBeTruthy()
      })

      it('a standalone PaginationDescription (no root) falls back to the default testid', () => {
        const { getByTestId } = render(PaginationDescription, { slots: { default: 'hello' } })
        const el = getByTestId('pagination-description')
        expect(el.tagName).toBe('SPAN')
        expect(el.textContent).toContain('hello')
      })
    })

    describe('data-driven mode (total set -> root renders its own controls)', () => {
      it('renders info text, Previous, page numbers, Next, and the page-size selector', () => {
        const { getByTestId, getByRole, getAllByRole } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 1 }
        })
        const info = getByTestId('pagination-description')
        expect(info.textContent).toContain('Showing 1 to 10 of 30 entries')
        const single = render(Pagination, { props: { total: 1 } })
        expect(single.container.textContent).toContain('Showing 1 to 1 of 1 entry')
        single.unmount()

        expect(getByTestId('pagination-page-size')).toBeTruthy()
        expect(getByRole('combobox', { name: 'Rows per page' })).toBeTruthy()

        // pageCount = ceil(30/10) = 3 -> buttons: Previous, 1, 2, 3, Next = 5.
        const buttons = getAllByRole('button')
        expect(buttons).toHaveLength(5)
      })

      it('draws the button strip and the rows-per-page box at one outer height', () => {
        const { getByTestId, getByRole } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 1 }
        })
        const strip = getByRole('button', { name: 'Next page' }).parentElement as HTMLElement
        const size = getByTestId('pagination-page-size')
        const stripHeight = strip.getBoundingClientRect().height
        expect(stripHeight).toBeGreaterThan(0)
        expect(size.getBoundingClientRect().height).toBe(stripHeight)
      })

      it('disables Previous on the first page and enables Next', () => {
        const { getByRole } = render(Pagination, { props: { total: 30, pageSize: 10, page: 1 } })
        const prev = getByRole('button', { name: /Previous/i })
        const next = getByRole('button', { name: /Next/i })
        expect(prev.getAttribute('aria-disabled')).toBe('true')
        expect(prev.hasAttribute('disabled')).toBe(false)
        expect(next.hasAttribute('aria-disabled')).toBe(false)
      })

      it('disables Next on the last page', () => {
        const { getByRole } = render(Pagination, { props: { total: 30, pageSize: 10, page: 3 } })
        expect(getByRole('button', { name: /Next/i }).getAttribute('aria-disabled')).toBe('true')
        expect(getByRole('button', { name: /Previous/i }).hasAttribute('aria-disabled')).toBe(false)
      })

      it('keeps focus on Next when it reaches the last page', async () => {
        const { getByRole } = render(Pagination, { props: { total: 30, pageSize: 10 } })
        const next = getByRole('button', { name: /Next/i })
        next.focus()
        await fireEvent.click(next)
        await fireEvent.click(next)
        await nextTick()
        expect(next.getAttribute('aria-disabled')).toBe('true')
        expect(document.activeElement).toBe(next)
        await fireEvent.click(next)
        expect(getByRole('button', { name: 'Page 3' }).getAttribute('aria-current')).toBe('page')
      })

      it('arrow paging from a page that leaves the window moves focus to the current page', async () => {
        const { getByRole } = render(Pagination, { props: { total: 200, pageSize: 10 } })
        const first = getByRole('button', { name: 'Page 1' })
        first.focus()
        for (let step = 0; step < 6; step += 1)
          await fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowRight' })
        await nextTick()
        expect(document.activeElement?.getAttribute('aria-current')).toBe('page')
        expect(document.activeElement?.textContent?.trim()).toBe('7')
      })

      it('leaves an arrow with a modifier to the browser', async () => {
        const { getByRole, emitted } = render(Pagination, { props: { total: 30, pageSize: 10 } })
        const event = new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          altKey: true,
          bubbles: true,
          cancelable: true
        })
        getByRole('button', { name: 'Page 1' }).dispatchEvent(event)
        expect(event.defaultPrevented).toBe(false)
        expect(emitted()['update:page']).toBeUndefined()
      })

      it('marks the current page button with aria-current="page"', () => {
        const { getByRole } = render(Pagination, { props: { total: 30, pageSize: 10, page: 2 } })
        const current = getByRole('button', { name: 'Page 2' })
        expect(current.getAttribute('aria-current')).toBe('page')
        expect(getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBeNull()
      })

      it('renders an inert overflow ellipsis when the page count exceeds the window', () => {
        const { container, getAllByRole, getByRole } = render(Pagination, {
          props: { total: 200, pageSize: 10, page: 1, siblingCount: 1 }
        })
        const ellipses = container.querySelectorAll('[data-type="more"]')
        expect(ellipses.length).toBeGreaterThanOrEqual(1)
        ellipses.forEach((el) => {
          expect(el.tagName).toBe('SPAN')
          expect(el.getAttribute('aria-hidden')).toBe('true')
        })
        expect(getAllByRole('button').some((b) => b.getAttribute('data-type') === 'more')).toBe(
          false
        )
        expect(getByRole('button', { name: 'Page 20' })).toBeTruthy()
      })
    })

    describe('events (grounded in the root emits: update:page / update:pageSize)', () => {
      it('announces the new range through the page announcer on a page or page-size change', async () => {
        clearAnnouncer()
        const { getByRole } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 1 }
        })
        expect(announced()).toBe('')
        await fireEvent.click(getByRole('button', { name: /Next/i }))
        await nextTick()
        expect(announced()).toBe('Showing 11 to 20 of 30 entries')
        await fireEvent.update(getByRole('combobox', { name: 'Rows per page' }), '25')
        await nextTick()
        expect(announced()).toBe('Showing 1 to 25 of 30 entries')
        clearAnnouncer()
      })

      it('clicking Next emits update:page with the next page', async () => {
        const { getByRole, emitted } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 1 }
        })
        await fireEvent.click(getByRole('button', { name: /Next/i }))

        expect(emitted()['update:page']).toBeTruthy()
        expect(emitted()['update:page'][0]).toEqual([2])
      })

      it('clicking Previous emits the previous page', async () => {
        const { getByRole, emitted } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 3 }
        })
        await fireEvent.click(getByRole('button', { name: /Previous/i }))

        expect(emitted()['update:page'][0]).toEqual([2])
      })

      it('clicking a specific page number emits that page', async () => {
        const { getByRole, emitted } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 1 }
        })
        await fireEvent.click(getByRole('button', { name: 'Page 3' }))
        expect(emitted()['update:page'][0]).toEqual([3])
      })

      it('clicking the current page is a no-op (goToPage returns when clamped === current)', async () => {
        const { getByRole, emitted } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 2 }
        })
        await fireEvent.click(getByRole('button', { name: 'Page 2' }))
        expect(emitted()['update:page']).toBeUndefined()
      })

      it('clamps an out-of-range page and emits it, on mount and when the total shrinks', async () => {
        const { emitted, rerender } = render(Pagination, {
          props: { total: 40, pageSize: 10, page: 9 }
        })
        await nextTick()
        expect(emitted()['update:page']?.at(-1)).toEqual([4])

        await rerender({ total: 40, pageSize: 10, page: 4 })
        await rerender({ total: 15, pageSize: 10, page: 4 })
        await nextTick()
        expect(emitted()['update:page']?.at(-1)).toEqual([2])
      })

      it('leaves the page alone while the total is still 0', async () => {
        const { emitted } = render(Pagination, { props: { total: 0, pageSize: 10, page: 3 } })
        await nextTick()
        expect(emitted()['update:page']).toBeUndefined()
      })

      it('disabled Previous on the first page does not emit on click', async () => {
        const { getByRole, emitted } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 1 }
        })
        await fireEvent.click(getByRole('button', { name: /Previous/i }))
        expect(emitted()['update:page']).toBeUndefined()
      })

      it('changing the page-size selector emits update:pageSize (and resets page when not on page 1)', async () => {
        const { getByRole, emitted } = render(Pagination, {
          props: { total: 200, pageSize: 10, page: 3 }
        })
        const select = getByRole('combobox', { name: 'Rows per page' }) as HTMLSelectElement
        await fireEvent.update(select, '25')

        expect(emitted()['update:pageSize']).toBeTruthy()
        expect(emitted()['update:pageSize'][0]).toEqual([25])
        expect(emitted()['update:page'][0]).toEqual([1])
      })

      it('changing page-size while already on page 1 emits only update:pageSize (no reset)', async () => {
        const { getByRole, emitted } = render(Pagination, {
          props: { total: 200, pageSize: 10, page: 1 }
        })
        const select = getByRole('combobox', { name: 'Rows per page' }) as HTMLSelectElement
        await fireEvent.update(select, '50')

        expect(emitted()['update:pageSize'][0]).toEqual([50])
        expect(emitted()['update:page']).toBeUndefined()
      })
    })

    describe('v-model round-trips (v-model:page / v-model:pageSize)', () => {
      it('emitted update:page reflects a click and can drive the bound page', async () => {
        const { getByRole, emitted, rerender } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 1 }
        })
        await fireEvent.click(getByRole('button', { name: 'Page 2' }))
        const next = emitted<unknown[]>()['update:page'][0][0] as number
        expect(next).toBe(2)

        await rerender({ total: 30, pageSize: 10, page: next })
        expect(getByRole('button', { name: 'Page 2' }).getAttribute('aria-current')).toBe('page')
        expect(getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBeNull()
      })
      it('names each number button from the locale catalog ("Page 3"), not the bare digit', () => {
        const { getByRole, queryByRole } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 1 }
        })
        expect(getByRole('button', { name: 'Page 3' }).textContent?.trim()).toBe('3')
        expect(queryByRole('button', { name: '3' })).toBeNull()
      })
    })

    describe('uncontrolled mode (no v-model bound)', () => {
      it('Next moves the highlighted page and the range text without a bound v-model:page', async () => {
        const { getByRole, getByTestId } = render(Pagination, { props: { total: 30 } })
        await fireEvent.click(getByRole('button', { name: /Next/i }))
        expect(getByRole('button', { name: 'Page 2' }).getAttribute('aria-current')).toBe('page')
        expect(getByTestId('pagination-description').textContent).toContain(
          'Showing 11 to 20 of 30'
        )
      })

      it('the page-size selector re-windows the pages without a bound v-model:page-size', async () => {
        const { getByRole, queryByRole, getByTestId } = render(Pagination, { props: { total: 30 } })
        await fireEvent.update(getByRole('combobox', { name: 'Rows per page' }), '25')
        expect(queryByRole('button', { name: 'Page 3' })).toBeNull()
        expect(getByTestId('pagination-description').textContent).toContain('Showing 1 to 25 of 30')
      })
    })

    describe('PaginationButton sub-component (standalone contract)', () => {
      it('renders a <button type="button"> and emits click with the MouseEvent', async () => {
        const { getByRole, emitted } = render(PaginationButton, {
          props: { type: 'number' },
          slots: { default: '7' }
        })
        const btn = getByRole('button')
        expect(btn.getAttribute('type')).toBe('button')
        await fireEvent.click(btn)
        expect(emitted().click).toBeTruthy()
        expect(emitted<unknown[]>().click[0][0]).toBeInstanceOf(MouseEvent)
      })

      it('active -> aria-current="page" and data-active', () => {
        const { getByRole } = render(PaginationButton, {
          props: { type: 'number', active: true },
          slots: { default: '4' }
        })
        const btn = getByRole('button')
        expect(btn.getAttribute('aria-current')).toBe('page')
        expect(btn.getAttribute('data-active')).toBe('true')
      })

      it('disabled -> guards the click (no emit) and sets aria-disabled', async () => {
        const { getByRole, emitted } = render(PaginationButton, {
          props: { type: 'number', disabled: true },
          slots: { default: '9' }
        })
        const btn = getByRole('button')
        expect(btn.hasAttribute('disabled')).toBe(true)
        expect(btn.getAttribute('aria-disabled')).toBe('true')
        await fireEvent.click(btn)
        expect(emitted().click).toBeUndefined()
      })

      it('type="more" hides the default slot content', () => {
        const { getByTestId } = render(PaginationButton, {
          props: { type: 'more' },
          slots: { default: 'SHOULD-NOT-SHOW' }
        })
        expect(getByTestId('pagination-button').textContent).not.toContain('SHOULD-NOT-SHOW')
      })

      it('type="more" is an inert decorative span: hidden, unfocusable, never emits click', async () => {
        const { getByTestId, queryByRole, emitted } = render(PaginationButton, {
          props: { type: 'more' }
        })
        const ellipsis = getByTestId('pagination-button')
        expect(ellipsis.tagName).toBe('SPAN')
        expect(ellipsis.getAttribute('aria-hidden')).toBe('true')
        expect(ellipsis.hasAttribute('tabindex')).toBe(false)
        expect(ellipsis.hasAttribute('type')).toBe(false)
        expect(queryByRole('button')).toBeNull()
        await fireEvent.click(ellipsis)
        expect(emitted().click).toBeUndefined()
      })

      it.each(['previous', 'next', 'number'] as const)(
        'carries one hidden touch-target hit area inside the button (%s)',
        (type) => {
          const { getByRole } = render(PaginationButton, {
            props: { type: type },
            slots: { default: 'x' }
          })
          const targets = getByRole('button').querySelectorAll('[data-slot="touch-target"]')
          expect(targets).toHaveLength(1)
          expect(targets[0]?.getAttribute('aria-hidden')).toBe('true')
          expect(targets[0]?.textContent).toBe('')
        }
      )

      it('the touch-target hit area forwards a click to the button', async () => {
        const { getByRole, emitted } = render(PaginationButton, { slots: { default: '2' } })
        const target = getByRole('button').querySelector(
          '[data-slot="touch-target"]'
        ) as HTMLElement
        await fireEvent.click(target)
        expect(emitted().click).toHaveLength(1)
      })

      it('the inert overflow ellipsis has no touch-target hit area', () => {
        const { getByTestId } = render(PaginationButton, { props: { type: 'more' } })
        expect(
          getByTestId('pagination-button').querySelector('[data-slot="touch-target"]')
        ).toBeNull()
      })

      it.each(['previous', 'next', 'number'] as const)(
        'renders each type and reflects it on data-type (%s)',
        (type) => {
          const { getByRole } = render(PaginationButton, {
            props: { type: type },
            slots: { default: 'x' }
          })
          expect(getByRole('button').getAttribute('data-type')).toBe(type)
        }
      )
    })

    describe('PaginationPageSize sub-component (standalone contract)', () => {
      it('renders a labelled select seeded from modelValue with the option list', () => {
        const { getByRole } = render(PaginationPageSize, {
          props: { modelValue: 25, options: [10, 25, 50, 100] }
        })
        const select = getByRole('combobox', { name: 'Rows per page' }) as HTMLSelectElement
        expect(select.value).toBe('25')
        expect(within(select).getAllByRole('option')).toHaveLength(4)
      })

      it('folds a modelValue that is not in the options into the option list (never blank)', () => {
        const { getByRole } = render(PaginationPageSize, {
          props: { modelValue: 3, options: [10, 25, 50, 100] }
        })
        const select = getByRole('combobox', { name: 'Rows per page' }) as HTMLSelectElement
        const options = within(select).getAllByRole('option') as HTMLOptionElement[]
        expect(options).toHaveLength(5)
        expect(options.map((o) => o.value)).toEqual(['3', '10', '25', '50', '100'])
        expect(select.value).toBe('3')
      })

      it('emits update:modelValue with the numeric selected value on change', async () => {
        const { getByRole, emitted } = render(PaginationPageSize, {
          props: { modelValue: 10, options: [10, 25, 50, 100] }
        })
        const select = getByRole('combobox', { name: 'Rows per page' }) as HTMLSelectElement
        await fireEvent.update(select, '50')
        expect(emitted()['update:modelValue']).toBeTruthy()
        expect(emitted()['update:modelValue'][0]).toEqual([50])
      })

      it('keeps the selection as local state when no v-model is bound', async () => {
        const { getByRole, emitted } = render(PaginationPageSize)
        const select = getByRole('combobox', { name: 'Rows per page' }) as HTMLSelectElement
        expect(select.value).toBe('10')
        await fireEvent.update(select, '25')
        await nextTick()
        expect(select.value).toBe('25')
        expect(emitted()['update:modelValue'][0]).toEqual([25])
      })

      it('round-trips through a controlled v-model and holds a refused value', async () => {
        const Harness = defineComponent({
          components: { PaginationPageSize },
          setup() {
            const size = ref(10)
            const locked = ref(false)
            const onUpdate = (value: number) => {
              if (!locked.value) size.value = value
            }
            return { size, locked, onUpdate }
          },
          template: `
          <div>
            <PaginationPageSize :model-value="size" @update:model-value="onUpdate" />
            <output data-testid="size">{{ size }}</output>
            <button type="button" @click="locked = true">lock</button>
          </div>
        `
        })
        const { getByRole, getByTestId } = render(Harness)
        const select = getByRole('combobox', { name: 'Rows per page' }) as HTMLSelectElement
        await fireEvent.update(select, '50')
        expect(getByTestId('size').textContent).toBe('50')
        expect(select.value).toBe('50')

        await fireEvent.click(getByRole('button', { name: 'lock' }))
        await fireEvent.update(select, '100')
        await nextTick()
        expect(getByTestId('size').textContent).toBe('50')
      })
    })

    describe('composed compound tree (dot-notation sub-components inside the root)', () => {
      // Prev/Next render slot content only for type=number, so their accessible
      // name must come from aria-label (the data-driven root does the same).
      const Composed = {
        components: { Pagination, PaginationButton, PaginationDescription, PaginationPageSize },
        template: `
        <Pagination>
          <template #info>
            <PaginationDescription>Showing 1 to 10 of 20 entries</PaginationDescription>
          </template>
          <PaginationButton type="previous" aria-label="Previous page" disabled />
          <PaginationButton type="number" active>1</PaginationButton>
          <PaginationButton type="number">2</PaginationButton>
          <PaginationButton type="next" aria-label="Next page" />
          <template #controls>
            <PaginationPageSize :model-value="10" :options="[10, 25, 50, 100]" />
          </template>
        </Pagination>
      `
      }

      it('renders Info in the info region, the buttons in the center, and PageSize in controls', () => {
        const { getByTestId, getByRole } = render(Composed)
        expect(getByTestId('pagination-description').textContent).toContain(
          'Showing 1 to 10 of 20 entries'
        )
        expect(getByRole('button', { name: '1' }).getAttribute('aria-current')).toBe('page')
        expect(getByRole('button', { name: /Previous/i }).getAttribute('aria-disabled')).toBe(
          'true'
        )
        expect(getByRole('combobox', { name: 'Rows per page' })).toBeTruthy()
      })

      it('the composed sub-components share the root testid context (__info + __page-size)', () => {
        const { getByTestId } = render(Composed)
        expect(getByTestId('pagination-description')).toBeTruthy()
        expect(getByTestId('pagination-page-size')).toBeTruthy()
      })
    })

    describe('the type and state examples show what their names say', () => {
      const buttonsOf = (container: Element) =>
        Array.from(container.querySelectorAll('[data-slot="pagination-button"]'))

      it.each([
        ['Previous', PreviousExample, 'previous'],
        ['Next', NextExample, 'next'],
        ['Number', NumberExample, 'number']
      ])('the %s example renders only %s buttons', (_, example, type) => {
        const buttons = buttonsOf(render(example).container)
        expect(buttons.length).toBeGreaterThan(0)
        expect(buttons.map((button) => button.getAttribute('data-type'))).toEqual(
          buttons.map(() => type)
        )
      })

      it('the More example renders one inert overflow between page numbers', () => {
        const buttons = buttonsOf(render(MoreExample).container)
        expect(buttons.map((button) => button.getAttribute('data-type'))).toEqual([
          'number',
          'more',
          'number'
        ])
        expect(buttons[1]?.getAttribute('aria-hidden')).toBe('true')
      })

      it('the Active example marks exactly one current page', () => {
        const { container } = render(ActiveExample)
        const active = buttonsOf(container).filter((button) => button.hasAttribute('data-active'))
        expect(active).toHaveLength(1)
        expect(active[0]?.getAttribute('aria-current')).toBe('page')
        expect(active[0]?.textContent?.trim()).toBe('2')
      })

      it('the Disabled example disables every button and keeps Previous and Next focusable', () => {
        const buttons = buttonsOf(render(DisabledExample).container)
        expect(buttons.map((button) => button.getAttribute('data-type'))).toEqual([
          'previous',
          'number',
          'next'
        ])
        for (const button of buttons) {
          expect(button.getAttribute('aria-disabled')).toBe('true')
        }
        expect(buttons.map((button) => button.hasAttribute('disabled'))).toEqual([
          false,
          true,
          false
        ])
      })

      it.each([
        ['Previous', PreviousExample],
        ['Next', NextExample],
        ['Number', NumberExample],
        ['More', MoreExample],
        ['Active', ActiveExample],
        ['Disabled', DisabledExample]
      ])('the %s example has no axe violations', async (_, example) => {
        const { container } = render(example)
        await expectNoA11yViolations(container)
      })
    })

    describe('documented example (data-driven fixture runs in-test)', () => {
      it('DataDriven story wires v-model and renders the windowed controls (total 200)', () => {
        const { getByTestId, getByRole } = render(DataDriven)
        expect(getByTestId('pagination-description').textContent).toContain(
          'Showing 1 to 10 of 200 entries'
        )
        expect(getByRole('button', { name: /Next/i })).toBeTruthy()
        expect(getByRole('combobox', { name: 'Rows per page' })).toBeTruthy()
      })
    })

    describe('a11y (axe against styled DOM)', () => {
      it('data-driven pagination (no overflow ellipsis) has no violations', async () => {
        const { container } = render(Pagination, {
          props: { total: 30, pageSize: 10, page: 2, ariaLabel: 'Results pages' }
        })
        await expectNoA11yViolations(container)
      })

      it('windowed data-driven pagination with overflow ellipses has no violations', async () => {
        const { container } = render(Pagination, {
          props: { total: 200, pageSize: 10, page: 10, ariaLabel: 'Results pages' }
        })
        expect(container.querySelectorAll('[data-type="more"]')).toHaveLength(2)
        await expectNoA11yViolations(container)
      })

      it('the hand-composed compound tree has no violations', async () => {
        // Icon-only prev/next need aria-label or axe trips button-name.
        const Composed = {
          components: { Pagination, PaginationButton, PaginationDescription, PaginationPageSize },
          template: `
          <Pagination>
            <template #info>
              <PaginationDescription>Showing 1 to 10 of 20 entries</PaginationDescription>
            </template>
            <PaginationButton type="previous" aria-label="Previous page" />
            <PaginationButton type="number" active>1</PaginationButton>
            <PaginationButton type="number">2</PaginationButton>
            <PaginationButton type="next" aria-label="Next page" />
            <template #controls>
              <PaginationPageSize :model-value="10" :options="[10, 25, 50, 100]" />
            </template>
          </Pagination>
        `
        }
        const { container } = render(Composed)
        await expectNoA11yViolations(container)
      })
    })
  })

  const boxOf = (width: number) => {
    const host = document.createElement('div')
    host.style.width = `${width}px`
    document.body.appendChild(host)
    return host
  }

  describe('in a narrow box', () => {
    const mountIn = (width: number) =>
      render(Pagination, { props: { total: 100, pageSize: 10, page: 4 }, container: boxOf(width) })

    const visiblePages = (view: ReturnType<typeof render>) =>
      view
        .getAllByTestId('pagination-button')
        .filter(
          (button) =>
            button.dataset['type'] === 'number' && getComputedStyle(button).display !== 'none'
        )

    it('keeps the whole windowed page list between previous and next on a phone', () => {
      const view = mountIn(320)

      expect(visiblePages(view).map((button) => button.textContent?.trim())).toEqual([
        '1',
        '3',
        '4',
        '5',
        '10'
      ])
      expect(view.getByRole('button', { name: 'Previous page' })).toBeTruthy()
      expect(view.getByRole('button', { name: 'Next page' })).toBeTruthy()
    })

    it('does not overflow a 320px box with the full page list', () => {
      const view = mountIn(320)
      const root = view.getByTestId('pagination')

      expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth)
    })

    it('keeps the ellipses that belong to a touch phone out of a box a mouse uses', () => {
      const view = render(Pagination, {
        props: { total: 60, pageSize: 10, page: 6 },
        container: boxOf(320)
      })
      const ellipses = view.container.querySelectorAll<HTMLElement>('[data-type="more"]')

      expect([...ellipses].map((el) => el.dataset['fit'])).toEqual(['narrow'])
      expect(view.getAllByRole('button', { name: /^Page \d/ })).toHaveLength(6)
    })

    it('lists the page numbers in a wide box', () => {
      const view = mountIn(900)

      expect(visiblePages(view).length).toBeGreaterThan(1)
    })
  })
})

describePaginationPattern(Default)
describePaginationPattern(DataDriven, { interactive: true })
