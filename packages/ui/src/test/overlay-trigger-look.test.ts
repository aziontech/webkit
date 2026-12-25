import './reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import FilterMenuDisabled from '../../examples/filter-menu/disabled.vue'
import HoverCardDefault from '../../examples/hover-card/default.vue'
import Popover, { PopoverTrigger } from '../components/overlay/popover'

const lineOf = (node: Node) => {
  const range = document.createRange()
  range.selectNodeContents(node)
  return range.getBoundingClientRect()
}

describe('overlay triggers (styled)', () => {
  it('keeps an inline link in a hover card on the baseline of its sentence', () => {
    const { container, getByRole } = render(HoverCardDefault)
    const sentence = container.querySelector('p')!.firstChild!
    const link = getByRole('link', { name: 'Jane Doe' })
    expect(sentence.textContent).toContain('Deployed by')
    expect(Math.abs(lineOf(link).bottom - lineOf(sentence).bottom)).toBeLessThan(0.1)
  })

  it('does not fade a trigger whose control draws its own disabled look', async () => {
    const { getByTestId } = render(FilterMenuDisabled)
    await nextTick()
    const trigger = getByTestId('filter-menu__trigger')
    expect(trigger.hasAttribute('data-disabled')).toBe(true)
    expect(getComputedStyle(trigger).opacity).toBe('1')
  })

  it('fades a disabled trigger made of plain content', async () => {
    const { getByTestId } = render({
      components: { Popover, PopoverTrigger },
      template: '<Popover disabled><PopoverTrigger>Details</PopoverTrigger></Popover>'
    })
    await nextTick()
    expect(getComputedStyle(getByTestId('popover-trigger')).opacity).toBe('0.5')
  })
})
