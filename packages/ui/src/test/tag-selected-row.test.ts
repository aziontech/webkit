import './reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import ConversationHistory from '../components/ai/conversation-history/conversation-history.vue'
import Countdown from '../components/content/countdown/countdown.vue'
import Tag from '../components/content/tag/tag.vue'
import Table from '../components/data/table/index'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const settle = async () => {
  await nextTick()
  await frame()
  await frame()
}

function tokenColor(property: 'backgroundColor' | 'borderTopColor', token: string) {
  const probe = document.createElement('span')
  probe.style.setProperty(
    property === 'backgroundColor' ? 'background-color' : 'border-top-color',
    `var(${token})`
  )
  probe.style.setProperty('border-top-style', 'solid')
  document.body.appendChild(probe)
  const color = getComputedStyle(probe)[property]
  probe.remove()
  return color
}

const row = (selected: boolean) =>
  h(
    Table.Row,
    { selected, 'data-testid': selected ? 'row-on' : 'row-off' },
    {
      default: () => [
        h(Table.Cell, null, {
          default: () => h(Tag, { severity: 'neutral', label: 'Staging', 'data-testid': 'tag' })
        }),
        h(Table.Cell, null, {
          default: () =>
            h(Countdown, {
              deadline: Date.now() + 3 * 86_400_000,
              'data-testid': 'countdown'
            })
        }),
        h(Table.Cell, null, {
          default: () => h(Tag, { severity: 'info', label: 'Admin', 'data-testid': 'info' })
        })
      ]
    }
  )

const SelectedTable = defineComponent({
  setup: () => () =>
    h(Table, null, {
      default: () => h(Table.Body, null, { default: () => [row(true), row(false)] })
    })
})

describe('neutral Tag on a selected row', () => {
  it('draws a surface pill with a hairline inside a selected table row and the TAG-1 fill elsewhere', async () => {
    const { getByTestId } = render(SelectedTable)
    await settle()

    const surface = tokenColor('backgroundColor', '--bg-surface')
    const selected = tokenColor('backgroundColor', '--bg-selected')
    const hairline = tokenColor('borderTopColor', '--border-default')
    expect(surface).not.toBe(selected)

    const on = getByTestId('row-on')
    const off = getByTestId('row-off')

    for (const id of ['tag', 'countdown']) {
      const pillOn = on.querySelector<HTMLElement>(`[data-testid="${id}"]`)!
      const pillOff = off.querySelector<HTMLElement>(`[data-testid="${id}"]`)!
      expect(pillOn.getAttribute('data-severity')).toBe('neutral')
      expect(getComputedStyle(pillOn).backgroundColor).toBe(surface)
      expect(getComputedStyle(pillOn).borderTopColor).toBe(hairline)
      expect(getComputedStyle(pillOff).backgroundColor).toBe(selected)
    }

    const info = on.querySelector<HTMLElement>('[data-testid="info"]')!
    expect(getComputedStyle(info).backgroundColor).toBe(tokenColor('backgroundColor', '--info'))
  })

  it('keeps the TAG-1 fill inside a selected tab, which draws no selected row fill', async () => {
    const { getByTestId } = render(
      defineComponent({
        setup: () => () =>
          h('div', { role: 'tablist', 'aria-label': 'Views' }, [
            h('button', { role: 'tab', 'aria-selected': 'true', type: 'button' }, [
              h(Tag, { severity: 'neutral', label: '3', 'data-testid': 'tab-tag' })
            ])
          ])
      })
    )
    await settle()

    expect(getComputedStyle(getByTestId('tab-tag')).backgroundColor).toBe(
      tokenColor('backgroundColor', '--bg-selected')
    )
  })

  it('draws the same pill inside a selected list row and a selected option', async () => {
    const { getByTestId } = render(
      defineComponent({
        setup: () => () =>
          h('div', null, [
            h('div', { role: 'tree', 'aria-label': 'Folders' }, [
              h('div', { role: 'treeitem', 'aria-selected': 'true' }, [
                h(Tag, { severity: 'neutral', label: 'Viewer', 'data-testid': 'list-tag' })
              ])
            ]),
            h('div', { role: 'listbox', 'aria-label': 'Roles' }, [
              h('div', { role: 'option', 'aria-selected': 'true' }, [
                h(Tag, { severity: 'neutral', label: 'Viewer', 'data-testid': 'option-tag' })
              ])
            ])
          ])
      })
    )
    await settle()

    const surface = tokenColor('backgroundColor', '--bg-surface')
    const hairline = tokenColor('borderTopColor', '--border-default')
    for (const id of ['list-tag', 'option-tag']) {
      expect(getComputedStyle(getByTestId(id)).backgroundColor).toBe(surface)
      expect(getComputedStyle(getByTestId(id)).borderTopColor).toBe(hairline)
    }
  })

  it('draws the same pill on the active row of a navigation list, which marks the page you are on', async () => {
    const items = [
      { id: 'c1', title: 'Fix the checkout errors', updatedAt: '2026-11-11T14:50:00Z', tag: 'Bug' },
      { id: 'c2', title: 'Purge the cache', updatedAt: '2026-11-11T13:10:00Z', tag: 'Ops' }
    ]
    const { container } = render(ConversationHistory, {
      props: { items, modelValue: 'c1', now: '2026-11-11T15:00:00Z' }
    })
    await settle()

    const tags = [...container.querySelectorAll<HTMLElement>('[data-slot="tag"]')]
    const active = tags.find((tag) => tag.closest('[aria-current="page"]'))!
    const idle = tags.find((tag) => !tag.closest('[aria-current="page"]'))!
    expect(active.getAttribute('data-severity')).toBe('neutral')
    expect(getComputedStyle(active).backgroundColor).toBe(
      tokenColor('backgroundColor', '--bg-surface')
    )
    expect(getComputedStyle(active).borderTopColor).toBe(
      tokenColor('borderTopColor', '--border-default')
    )
    expect(getComputedStyle(idle).backgroundColor).toBe(
      tokenColor('backgroundColor', '--bg-selected')
    )
  })
})
