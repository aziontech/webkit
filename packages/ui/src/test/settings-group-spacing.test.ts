import './reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'

import SettingsGroup from '../components/layout/settings-group/settings-group.vue'

const marginTop = (el: Element) => Number.parseFloat(getComputedStyle(el).marginTop)

describe('SettingsGroup band spacing', () => {
  it('spaces a group from a SettingsGroup before it, never from another section', () => {
    const { getAllByTestId } = render(() =>
      h('div', { class: 'flex flex-col' }, [
        h('section', { 'data-testid': 'card' }, 'Card'),
        h(SettingsGroup, { label: 'General' }, () => 'Body'),
        h(SettingsGroup, { label: 'Access' }, () => 'Body')
      ])
    )
    const [first, second] = getAllByTestId('settings-group')
    expect(marginTop(first!)).toBe(0)
    expect(marginTop(second!)).toBeGreaterThan(0)
  })
})
