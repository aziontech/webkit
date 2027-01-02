import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref, Teleport } from 'vue'

import { supportsAnchoredPopover, useAnchoredPopover } from './index'
import { addAnchorName, removeAnchorName, toAnchorName } from './lib/anchor-name'
import { MAX_POSITION_TRY_FALLBACKS, nativePanelStyle } from './lib/native-style'
import {
  availableSpace,
  candidatePlacements,
  placementDeclarations,
  positionArea,
  toLogicalSide,
  toPhysicalPlacement
} from './lib/placement-css'

const geometry = { sideOffset: 4, alignOffset: 0, padding: { x: 8, y: 8 } }

describe('placement CSS', () => {
  it('maps a logical side and alignment to a physical position-area', () => {
    expect(positionArea(toPhysicalPlacement('bottom', 'start', 'ltr'))).toBe('span-right bottom')
    expect(positionArea(toPhysicalPlacement('bottom', 'start', 'rtl'))).toBe('span-left bottom')
    expect(positionArea(toPhysicalPlacement('top', 'center', 'ltr'))).toBe('top')
    expect(positionArea(toPhysicalPlacement('end', 'start', 'ltr'))).toBe('right span-bottom')
    expect(positionArea(toPhysicalPlacement('end', 'start', 'rtl'))).toBe('left span-bottom')
    expect(positionArea(toPhysicalPlacement('start', 'end', 'ltr'))).toBe('left span-top')
  })

  it('puts the gap on the edge facing the anchor and the padding on the viewport edges', () => {
    const below = placementDeclarations(toPhysicalPlacement('bottom', 'start', 'ltr'), geometry)
    expect(below['margin-top']).toBe('4px')
    expect(below['margin-bottom']).toBe('0')
    expect(below['bottom']).toBe('8px')
    expect(below['right']).toBe('8px')
    expect(below['top']).toBe('0')
    expect(below['left']).toBe('0')
    expect(below['max-height']).toBeUndefined()

    const capped = placementDeclarations(
      toPhysicalPlacement('bottom', 'start', 'ltr'),
      geometry,
      true
    )
    expect(capped['max-height']).toBe('min(var(--anchored-popover-max-height), calc(100% - 12px))')
    expect(capped['max-width']).toBe('min(var(--anchored-popover-max-width), calc(100% - 8px))')

    const centred = placementDeclarations(toPhysicalPlacement('top', 'center', 'ltr'), geometry)
    expect(centred['margin-bottom']).toBe('4px')
    expect(centred['left']).toBe('8px')
    expect(centred['right']).toBe('8px')
  })

  it('measures the free space beside the anchor on each screen side', () => {
    const anchor = { top: 100, right: 300, bottom: 140, left: 200 }
    const viewport = { width: 1000, height: 600 }
    expect(availableSpace({ side: 'bottom', align: 'start' }, anchor, viewport)).toBe(460)
    expect(availableSpace({ side: 'top', align: 'start' }, anchor, viewport)).toBe(100)
    expect(availableSpace({ side: 'right', align: 'start' }, anchor, viewport)).toBe(700)
    expect(availableSpace({ side: 'left', align: 'start' }, anchor, viewport)).toBe(200)
  })

  it('reads a measured screen side back in the logical vocabulary', () => {
    expect(toLogicalSide('right', 'ltr')).toBe('end')
    expect(toLogicalSide('right', 'rtl')).toBe('start')
    expect(toLogicalSide('bottom', 'rtl')).toBe('bottom')
  })

  it('tries the opposite side, then the mirrored alignment, then above and below for a side', () => {
    const areas = candidatePlacements('end', 'start', [], true, 'ltr').map(positionArea)
    expect(areas[0]).toBe('right span-bottom')
    expect(areas[1]).toBe('left span-bottom')
    expect(areas).toContain('span-right bottom')
    expect(areas).toContain('span-right top')
    expect(new Set(areas).size).toBe(areas.length)
  })

  it('keeps one side when flipping is off, and follows the auto sides in order', () => {
    expect(candidatePlacements('bottom', 'center', [], false, 'ltr').map(positionArea)).toEqual([
      'bottom'
    ])
    expect(
      candidatePlacements('auto', 'center', ['top', 'bottom'], true, 'ltr').map(positionArea)
    ).toEqual(['top', 'bottom'])
  })
})

describe('native panel style', () => {
  const candidates = candidatePlacements('bottom', 'start', [], true, 'ltr')
  const input = {
    candidates,
    geometry,
    anchorName: '--anchored-popover-a',
    measured: null,
    limits: null,
    matchTriggerWidth: false,
    space: null,
    box: null
  }

  it('places the preferred side with no cap, so a panel that does not fit tries the next', () => {
    const style = nativePanelStyle(input)
    expect(style['positionAnchor']).toBe('--anchored-popover-a')
    expect(style['positionArea']).toBe('span-right bottom')
    expect(style['maxHeight']).toBeUndefined()
    expect(style['positionTryFallbacks']?.split(', ')).toHaveLength(candidates.length - 1)
  })

  it('adds capped last resorts, the roomiest side first, once the panel limits are read', () => {
    const panel = document.createElement('div')
    const style = nativePanelStyle({
      ...input,
      limits: { panel, maxHeight: '320px', maxWidth: '100vw' },
      space: (placement) => (placement.side === 'top' ? 500 : 100),
      matchTriggerWidth: true
    })
    expect(style['--anchored-popover-max-height']).toBe('320px')
    expect(style['width']).toBe('anchor-size(width)')
    const fallbacks = style['positionTryFallbacks']?.split(', ') ?? []
    expect(fallbacks).toHaveLength(MAX_POSITION_TRY_FALLBACKS)
    expect(fallbacks.slice(0, candidates.length - 1)).toEqual(
      nativePanelStyle(input)['positionTryFallbacks']?.split(', ')
    )
  })

  it('caps the panel at the tallest room its placements have', () => {
    const panel = document.createElement('div')
    const limits = { panel, maxHeight: '320px', maxWidth: '100vw' }
    const { sideOffset, alignOffset, padding } = geometry
    const anchor = { top: 100, right: 200, bottom: 132, left: 100, width: 100, height: 32 }
    const box = { anchor, width: 1000, height: 600 }
    const capped = (extra: Partial<typeof input> = {}) =>
      nativePanelStyle({ ...input, ...extra, limits, box })['maxHeight']
    const at = (px: number) => `min(var(--anchored-popover-max-height), ${px}px)`
    const beside = (align: 'start' | 'center') => candidatePlacements('end', align, [], true, 'ltr')
    expect(capped()).toBe(at(600 - 132 - sideOffset - padding.y))
    expect(capped({ candidates: beside('start') })).toBe(at(600 - 100 - alignOffset - padding.y))
    expect(capped({ candidates: beside('center') })).toBe(at(600 - 2 * padding.y))
    expect(nativePanelStyle({ ...input, limits })['maxHeight']).toBeUndefined()
  })

  it('never lists more fallbacks than the browser tries, and keeps a capped last resort', () => {
    const panel = document.createElement('div')
    const many = candidatePlacements('end', 'start', [], true, 'ltr')
    const style = nativePanelStyle({
      ...input,
      candidates: many,
      limits: { panel, maxHeight: '320px', maxWidth: '100vw' },
      space: (placement) => (placement.side === 'bottom' ? 500 : 100)
    })
    const fallbacks = style['positionTryFallbacks']?.split(', ') ?? []
    expect(many.length - 1).toBeGreaterThan(MAX_POSITION_TRY_FALLBACKS)
    expect(fallbacks).toHaveLength(MAX_POSITION_TRY_FALLBACKS)
    const rules = [...document.adoptedStyleSheets.flatMap((sheet) => [...sheet.cssRules])]
    const last = rules.find((rule) => rule.cssText.startsWith(`@position-try ${fallbacks.at(-1)} `))
    expect(last?.cssText).toContain('span-right bottom')
    expect(last?.cssText).toContain('max-height')
  })
})

describe('anchor names', () => {
  it('adds and removes one name without touching the names of other overlays', () => {
    const el = document.createElement('button')
    const first = toAnchorName('v-1')
    const second = toAnchorName('v:2')
    expect(second).toBe('--anchored-popover-v-2')
    addAnchorName(el, first)
    addAnchorName(el, second)
    addAnchorName(el, first)
    expect(el.style.getPropertyValue('anchor-name')).toBe(`${first}, ${second}`)
    removeAnchorName(el, first)
    expect(el.style.getPropertyValue('anchor-name')).toBe(second)
    removeAnchorName(el, second)
    expect(el.style.getPropertyValue('anchor-name')).toBe('')
  })
})

describe('useAnchoredPopover', () => {
  const Host = defineComponent({
    props: {
      side: { type: String, default: 'bottom' },
      rows: { type: Number, default: 0 }
    },
    setup(props) {
      const open = ref(false)
      const triggerEl = ref<HTMLElement | null>(null)
      const panelEl = ref<HTMLElement | null>(null)
      const { panelStyle, resolvedSide, native } = useAnchoredPopover({
        triggerRef: triggerEl,
        panelRef: panelEl,
        isOpen: open,
        side: () => props.side as 'bottom',
        align: 'start',
        sideOffset: 4
      })
      return () => [
        h(
          'button',
          {
            ref: triggerEl,
            type: 'button',
            style: 'position: fixed; top: 40px; left: 40px; width: 80px; height: 32px',
            onClick: () => (open.value = !open.value)
          },
          'Open'
        ),
        h(Teleport, { to: 'body' }, [
          open.value
            ? h(
                'div',
                {
                  ref: panelEl,
                  'data-testid': 'panel',
                  'data-side': resolvedSide.value,
                  'data-native': native.value ? '' : undefined,
                  style: [panelStyle.value, { display: 'flex', flexDirection: 'column' }]
                },
                props.rows
                  ? h(
                      'div',
                      { 'data-testid': 'list', style: 'min-height: 0; overflow-y: auto' },
                      Array.from({ length: props.rows }, (_, i) =>
                        h('div', { style: 'width: 120px; height: 40px' }, `Row ${i}`)
                      )
                    )
                  : h('div', { style: 'width: 120px; height: 40px' }, 'Panel')
              )
            : null
        ])
      ]
    }
  })

  const panel = () => document.querySelector<HTMLElement>('[data-testid="panel"]')

  it('detects the platform features', () => {
    expect(supportsAnchoredPopover()).toBe(
      CSS.supports('anchor-name: --a') && 'showPopover' in HTMLElement.prototype
    )
  })

  it('shows the panel in the top layer, anchored to the trigger by CSS', async () => {
    if (!supportsAnchoredPopover()) return
    const view = render(Host)
    const trigger = view.getByRole('button')
    trigger.click()
    await waitFor(() => expect(panel()).not.toBeNull())
    const el = panel()!
    expect(el.getAttribute('popover')).toBe('manual')
    expect(el.matches(':popover-open')).toBe(true)
    expect(el.hasAttribute('data-anchored-popover')).toBe(true)
    const name = el.style.getPropertyValue('position-anchor')
    expect(name).toMatch(/^--anchored-popover-/)
    expect(trigger.style.getPropertyValue('anchor-name')).toContain(name)
    expect(el.style.getPropertyValue('position-area')).toBe('span-right bottom')
    expect(el.style.getPropertyValue('position-try-fallbacks')).not.toBe('')
    await waitFor(() => {
      const box = el.getBoundingClientRect()
      expect(Math.round(box.top)).toBe(40 + 32 + 4)
      expect(Math.round(box.left)).toBe(40)
    })
    expect(el.dataset['side']).toBe('bottom')
  })

  it('flips above the trigger when there is no room below', async () => {
    if (!supportsAnchoredPopover()) return
    const view = render(Host)
    const trigger = view.getByRole('button')
    trigger.style.top = `${window.innerHeight - 40}px`
    trigger.click()
    await waitFor(() => expect(panel()?.dataset['side']).toBe('top'))
    expect(panel()!.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight - 40)
  })

  it.each(['bottom', 'end'])(
    'keeps the scroll of a list taller than the room when a row repaints (%s)',
    async (side) => {
      if (!supportsAnchoredPopover()) return
      const view = render(Host, { props: { rows: 60, side } })
      view.getByRole('button').click()
      const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
      await waitFor(() => expect(panel()?.dataset['side']).toBeTruthy())
      await frame()
      await frame()
      const list = document.querySelector<HTMLElement>('[data-testid="list"]')!
      expect(panel()!.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight - 8)
      expect(panel()!.getBoundingClientRect().height).toBeGreaterThan(200)
      list.scrollTop = 300
      await frame()
      const row = list.children[10] as HTMLElement
      row.style.backgroundColor = 'red'
      await frame()
      await frame()
      expect(list.scrollTop).toBe(300)
    }
  )

  it('releases the anchor name when it is unmounted', async () => {
    if (!supportsAnchoredPopover()) return
    const view = render(Host)
    const trigger = view.getByRole('button')
    trigger.click()
    await waitFor(() => expect(panel()).not.toBeNull())
    view.unmount()
    await nextTick()
    expect(trigger.style.getPropertyValue('anchor-name')).toBe('')
  })
})
