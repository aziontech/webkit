import { render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import { overscroll } from '../../test/overscroll'
import { useScrollEdges, type UseScrollEdgesReturn } from './index'

const host = (dir: 'ltr' | 'rtl', sink: { edges?: UseScrollEdgesReturn; el?: HTMLElement }) =>
  defineComponent({
    setup() {
      const scroller = ref<HTMLElement | null>(null)
      sink.edges = useScrollEdges(scroller)
      return () =>
        h(
          'div',
          {
            ref: (el) => {
              scroller.value = el as HTMLElement | null
              sink.el = (el as HTMLElement | null) ?? undefined
            },
            dir,
            style: { width: '100px', overflowX: 'auto' },
            onScroll: () => sink.edges?.measure()
          },
          [h('div', { style: { width: '400px', height: '10px' } })]
        )
    }
  })

const settle = async (): Promise<void> => {
  await nextTick()
  await new Promise((done) => requestAnimationFrame(() => done(null)))
}

describe('useScrollEdges', () => {
  it.each(['ltr', 'rtl'] as const)(
    'tracks both inline edges as the scroller moves (%s)',
    async (dir) => {
      const sink: { edges?: UseScrollEdgesReturn; el?: HTMLElement } = {}
      render(host(dir, sink))
      await settle()
      expect(sink.edges?.start.value).toBe(0)
      expect(sink.edges?.end.value).toBe(24)

      const el = sink.el as HTMLElement
      el.scrollLeft = dir === 'rtl' ? -150 : 150
      sink.edges?.measure()
      expect(sink.edges?.start.value).toBe(24)
      expect(sink.edges?.end.value).toBe(24)

      el.scrollLeft = dir === 'rtl' ? -300 : 300
      sink.edges?.measure()
      expect(sink.edges?.start.value).toBe(24)
      expect(sink.edges?.end.value).toBe(0)
    }
  )

  it.each(['ltr', 'rtl'] as const)(
    'reports no edge on the side iOS stretches (%s)',
    async (dir) => {
      const sink: { edges?: UseScrollEdgesReturn; el?: HTMLElement } = {}
      render(host(dir, sink))
      await settle()
      const sign = dir === 'rtl' ? -1 : 1
      overscroll(sink.el as HTMLElement, sign * -120)
      expect(sink.edges?.start.value).toBe(0)
      expect(sink.edges?.end.value).toBe(24)
      overscroll(sink.el as HTMLElement, sign * 420)
      expect(sink.edges?.start.value).toBe(24)
      expect(sink.edges?.end.value).toBe(0)
    }
  )

  it('ignores an overflow of a few pixels and caps the fade size', async () => {
    const sink: { edges?: UseScrollEdgesReturn; el?: HTMLElement } = {}
    render(host('ltr', sink))
    await settle()
    const content = sink.el?.firstElementChild as HTMLElement
    content.style.width = '103px'
    await settle()
    sink.edges?.measure()
    expect(sink.edges?.end.value).toBe(0)
    content.style.width = '110px'
    await settle()
    sink.edges?.measure()
    expect(sink.edges?.end.value).toBe(10)
    content.style.width = '400px'
    await settle()
    sink.edges?.measure()
    expect(sink.edges?.end.value).toBe(24)
  })

  it('reports no edge when the content fits', async () => {
    const sink: { edges?: UseScrollEdgesReturn; el?: HTMLElement } = {}
    render(host('ltr', sink))
    await settle()
    ;(sink.el?.firstElementChild as HTMLElement).style.width = '50px'
    await settle()
    sink.edges?.measure()
    expect(sink.edges?.start.value).toBe(0)
    expect(sink.edges?.end.value).toBe(0)
  })

  it.each(['ltr', 'rtl'] as const)(
    'measures the columns frozen at the inline start (%s)',
    async (dir) => {
      const sink: { edges?: UseScrollEdgesReturn } = {}
      const Host = defineComponent({
        setup() {
          const scroller = ref<HTMLElement | null>(null)
          sink.edges = useScrollEdges(scroller, { columns: 'th' })
          const cell = (frozen: string | undefined, width: string) =>
            h('th', {
              'data-frozen': frozen,
              style: {
                width,
                padding: '0',
                flex: 'none',
                position: frozen ? 'sticky' : undefined,
                insetInlineStart: frozen ? '0' : undefined
              }
            })
          return () =>
            h(
              'div',
              {
                ref: scroller,
                dir,
                style: { width: '200px', overflowX: 'auto' }
              },
              [
                h('table', { style: { display: 'block' } }, [
                  h('tr', { style: { display: 'flex', width: '600px' } }, [
                    cell('start', '72px'),
                    cell(undefined, '400px')
                  ])
                ])
              ]
            )
        }
      })
      render(Host)
      await settle()
      expect(sink.edges?.startInset.value).toBe(72)
    }
  )

  it('scrolls a control reached by keyboard clear of the frozen end column', async () => {
    const cell = (style: object, frozen?: string, child?: unknown) =>
      h('th', { 'data-frozen': frozen, style: { padding: '0', flex: 'none', ...style } }, [
        child as never
      ])
    const Host = defineComponent({
      setup() {
        const scroller = ref<HTMLElement | null>(null)
        const { endInset } = useScrollEdges(scroller, { columns: 'th' })
        return () =>
          h(
            'div',
            {
              ref: scroller,
              'data-testid': 'scroller',
              style: {
                width: '200px',
                overflowX: 'auto',
                scrollPaddingInlineEnd: `${endInset.value}px`
              }
            },
            [
              h('table', { style: { display: 'block' } }, [
                h('tr', { style: { display: 'flex', width: '400px' } }, [
                  cell(
                    { width: '360px', textAlign: 'start' },
                    undefined,
                    h('button', {
                      'data-testid': 'covered',
                      style: { width: '30px', marginInlineStart: '165px' }
                    })
                  ),
                  cell({ width: '40px', position: 'sticky', insetInlineEnd: '0' }, 'end')
                ])
              ])
            ]
          )
      }
    })
    const view = render(Host)
    await settle()
    const button = view.getByTestId('covered')
    const reveal = vi.spyOn(button, 'scrollIntoView')
    const visible: object = { focusVisible: true }
    button.focus(visible)
    await settle()
    expect(reveal).toHaveBeenCalledOnce()
    const edge = view.getByTestId('scroller').getBoundingClientRect().right - 40
    expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(edge + 1)
  })
})
