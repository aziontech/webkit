import { describe, expect, it } from 'vitest'
import { type Component, defineComponent, h, ref } from 'vue'

import {
  describeAccordionPattern,
  describeCarouselPattern,
  describeCheckboxPattern,
  describeComboboxPattern,
  describeDialogPattern,
  describeGridPattern,
  describeHoverCardPattern,
  describeListboxPattern,
  describeMenubarPattern,
  describeMenuPattern,
  describePaginationPattern,
  describePopoverPattern,
  describeRadioGroupPattern,
  describeSliderPattern,
  describeSpinbuttonPattern,
  describeSwitchPattern,
  describeTabsPattern,
  describeToolbarPattern,
  describeTooltipPattern,
  describeTreegridPattern,
  describeTreePattern
} from './index'

const rules = (failures: string[]) => failures.map((f) => f.split(':')[0])

const fixture = (render: () => ReturnType<typeof h>): Component => defineComponent({ render })

const tabs = (keys: 'none' | 'physical') =>
  defineComponent({
    setup() {
      const selected = ref(0)
      const els: HTMLElement[] = []
      const onKeydown = (event: KeyboardEvent) => {
        if (keys === 'none') return
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
        if (!step) return
        selected.value = (selected.value + step + 3) % 3
        els[selected.value]?.focus()
      }
      return () =>
        h('div', [
          h(
            'div',
            { role: 'tablist', 'aria-label': 'Sections', onKeydown },
            [0, 1, 2].map((i) =>
              h(
                'button',
                {
                  ref: (el: unknown) => (els[i] = el as HTMLElement),
                  role: 'tab',
                  id: `t${i}`,
                  'aria-selected': String(selected.value === i),
                  'aria-controls': `p${i}`,
                  tabindex: keys === 'none' || selected.value === i ? 0 : -1
                },
                `Tab ${i}`
              )
            )
          ),
          h(
            'div',
            { role: 'tabpanel', id: `p${selected.value}`, 'aria-labelledby': `t${selected.value}` },
            'Panel'
          )
        ])
    }
  })

describe('the pattern checks fail a component that breaks the pattern', () => {
  it('tabs: no roving tab stop and no arrow keys', async () => {
    const found = rules(await describeTabsPattern.run(tabs('none'), 'ltr'))
    expect(found).toEqual(expect.arrayContaining(['tab-roving', 'tab-next']))
  })

  it('tabs: arrows that ignore the reading direction pass in ltr and fail in rtl', async () => {
    expect(rules(await describeTabsPattern.run(tabs('physical'), 'ltr'))).not.toContain('tab-next')
    expect(rules(await describeTabsPattern.run(tabs('physical'), 'rtl'))).toContain('tab-next')
  })

  it('listbox: a trigger without aria-expanded that opens nothing', async () => {
    const broken = fixture(() => h('button', { 'aria-haspopup': 'listbox' }, 'Region'))
    expect(rules(await describeListboxPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['trigger-expanded', 'listbox-open'])
    )
  })

  it('combobox: an input with the role and no popup', async () => {
    const broken = fixture(() => h('input', { role: 'combobox', 'aria-label': 'City' }))
    expect(rules(await describeComboboxPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['combobox-expanded', 'combobox-open'])
    )
  })

  it('menu: a menu that opens without moving focus into it', async () => {
    const broken = defineComponent({
      setup() {
        const open = ref(false)
        return () =>
          h('div', [
            h(
              'button',
              {
                'aria-haspopup': 'menu',
                'aria-expanded': String(open.value),
                onClick: () => (open.value = !open.value)
              },
              'Actions'
            ),
            open.value
              ? h('div', { role: 'menu', 'aria-label': 'Actions' }, [
                  h('div', { role: 'menuitem', tabindex: -1 }, 'Edit'),
                  h('div', { role: 'menuitem', tabindex: -1 }, 'Remove')
                ])
              : null
          ])
      }
    })
    expect(rules(await describeMenuPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['menu-first', 'menu-escape'])
    )
  }, 30_000)

  it('dialog: no aria-modal, no focus move, no Escape', async () => {
    const broken = defineComponent({
      setup() {
        const open = ref(false)
        return () =>
          h('div', [
            h('button', { onClick: () => (open.value = true) }, 'Open'),
            open.value
              ? h('div', { role: 'dialog', 'aria-label': 'Edit' }, [h('button', 'Save')])
              : null
          ])
      }
    })
    expect(rules(await describeDialogPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['dialog-modal', 'dialog-focus', 'dialog-escape'])
    )
  })

  it('accordion: a header outside a heading that does not toggle', async () => {
    const broken = fixture(() => h('div', [h('button', { 'aria-expanded': 'false' }, 'Billing')]))
    expect(rules(await describeAccordionPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['header-heading', 'header-toggle'])
    )
  })

  it('radio group: every radio a tab stop and no arrow keys', async () => {
    const broken = fixture(() =>
      h(
        'div',
        { role: 'radiogroup', 'aria-label': 'Plan' },
        ['Free', 'Pro'].map((label, i) =>
          h('span', { role: 'radio', tabindex: 0, 'aria-checked': String(i === 0) }, label)
        )
      )
    )
    expect(rules(await describeRadioGroupPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['radio-roving', 'radio-arrowdown'])
    )
  })

  it('slider: a thumb that ignores the keys', async () => {
    const broken = fixture(() =>
      h('div', {
        role: 'slider',
        tabindex: 0,
        'aria-label': 'Volume',
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': 50
      })
    )
    expect(rules(await describeSliderPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['slider-home', 'slider-increase', 'slider-end'])
    )
  })

  it('switch and checkbox: Space does nothing', async () => {
    const control = (role: string) =>
      fixture(() =>
        h('span', { role, tabindex: 0, 'aria-checked': 'false', 'aria-label': 'Alerts' })
      )
    expect(rules(await describeSwitchPattern.run(control('switch'), 'ltr'))).toContain(
      'switch-space'
    )
    expect(rules(await describeCheckboxPattern.run(control('checkbox'), 'ltr'))).toContain(
      'checkbox-space'
    )
  })

  it('toolbar: every control a tab stop and no arrow keys', async () => {
    const broken = fixture(() =>
      h('div', { role: 'toolbar', 'aria-label': 'Format' }, [
        h('button', 'Bold'),
        h('button', 'Italic')
      ])
    )
    expect(rules(await describeToolbarPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['toolbar-roving', 'toolbar-next'])
    )
  })

  it('tree: every item a tab stop and no arrow keys', async () => {
    const broken = fixture(() =>
      h(
        'ul',
        { role: 'tree', 'aria-label': 'Files' },
        ['src', 'test'].map((label) =>
          h('li', { role: 'treeitem', tabindex: 0, 'aria-level': 1 }, label)
        )
      )
    )
    expect(rules(await describeTreePattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['tree-roving', 'tree-down'])
    )
  })

  it('grid: every cell a tab stop and no arrow keys', async () => {
    const broken = fixture(() =>
      h(
        'div',
        { role: 'grid', 'aria-label': 'Invoices' },
        [0, 1].map((r) =>
          h(
            'div',
            { role: 'row' },
            [0, 1].map((c) => h('div', { role: 'gridcell', tabindex: 0 }, `${r}-${c}`))
          )
        )
      )
    )
    expect(rules(await describeGridPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['grid-roving', 'grid-next-cell', 'grid-down'])
    )
  })

  it('spinbutton: a value that ignores the arrows', async () => {
    const broken = fixture(() =>
      h('div', { role: 'spinbutton', tabindex: 0, 'aria-label': 'Replicas', 'aria-valuenow': 2 })
    )
    expect(rules(await describeSpinbuttonPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['spinbutton-up', 'spinbutton-down'])
    )
  })

  it('tooltip: a trigger whose tip never shows', async () => {
    const broken = fixture(() => h('button', { 'aria-label': 'Copy' }))
    expect(rules(await describeTooltipPattern.run(broken, 'ltr'))).toContain('tooltip-focus')
  })

  it('carousel: an unnamed carousel of unnamed slides with no slide controls', async () => {
    const broken = fixture(() =>
      h('div', { 'aria-roledescription': 'carousel' }, [
        h(
          'ul',
          [0, 1].map((i) => h('li', { 'aria-roledescription': 'slide' }, `Slide ${i}`))
        )
      ])
    )
    expect(rules(await describeCarouselPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['carousel-role', 'carousel-name', 'slide-name', 'carousel-next'])
    )
  })

  it('menubar: every item a tab stop and no arrow keys', async () => {
    const broken = fixture(() =>
      h(
        'div',
        { role: 'menubar' },
        ['File', 'Edit'].map((label) => h('div', { role: 'menuitem', tabindex: 0 }, label))
      )
    )
    expect(rules(await describeMenubarPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['menubar-name', 'menubar-roving', 'menubar-next'])
    )
  })

  it('treegrid: every row a tab stop and no arrow keys', async () => {
    const broken = fixture(() =>
      h(
        'div',
        { role: 'treegrid', 'aria-label': 'Spans' },
        ['root', 'child'].map((label, i) =>
          h('div', { role: 'row', tabindex: 0, 'aria-level': i + 1 }, [
            h('span', { role: 'gridcell' }, label)
          ])
        )
      )
    )
    expect(rules(await describeTreegridPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['treegrid-roving', 'treegrid-down'])
    )
  })

  it('popover: a trigger without the popup attributes that opens nothing', async () => {
    const broken = fixture(() => h('button', { 'aria-haspopup': 'true' }, 'Filters'))
    expect(rules(await describePopoverPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['popover-haspopup', 'popover-expanded', 'popover-open'])
    )
  })

  it('hover card: a trigger whose card never shows', async () => {
    const broken = fixture(() => h('a', { href: '#jane' }, 'Jane Doe'))
    expect(rules(await describeHoverCardPattern.run(broken, 'ltr'))).toContain('hovercard-focus')
  })

  it('pagination: an unnamed navigation with no current page', async () => {
    const broken = fixture(() =>
      h('nav', [h('button', '1'), h('button', '2'), h('button', { 'aria-label': '' })])
    )
    expect(rules(await describePaginationPattern.run(broken, 'ltr'))).toEqual(
      expect.arrayContaining(['pagination-name', 'pagination-control-name', 'pagination-current'])
    )
  })
})
