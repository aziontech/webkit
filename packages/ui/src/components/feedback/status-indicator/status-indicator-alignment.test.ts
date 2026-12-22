import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'

import StatusIndicator from './status-indicator.vue'

const inLine = (loading: boolean, size: string) => {
  const { container, getByTestId, unmount } = render(() =>
    h('div', { class: size }, [
      h('span', { class: 'text-body-sm', 'data-testid': 'text' }, 'Status'),
      h(StatusIndicator, { label: 'Active', loading })
    ])
  )
  const line = container.firstElementChild!.getBoundingClientRect()
  const text = getByTestId('text').getBoundingClientRect()
  const label = document.createRange()
  label.selectNodeContents(getByTestId('status-indicator__label'))
  const box = label.getBoundingClientRect()
  unmount()
  return { height: line.height, offset: box.top - line.top, shift: box.bottom - text.bottom }
}

const lineOfText = (size: string) => {
  const { container, unmount } = render(() => h('div', { class: size }, 'Status'))
  const { height } = container.firstElementChild!.getBoundingClientRect()
  unmount()
  return height
}

describe('StatusIndicator', () => {
  describe('beside text (styled)', () => {
    it.each([false, true])(
      'sits on the text baseline without growing the line, loading %s',
      (loading) => {
        const line = inLine(loading, 'text-body-sm')
        expect(Math.abs(line.shift)).toBeLessThan(0.3)
        expect(Math.abs(line.height - lineOfText('text-body-sm'))).toBeLessThan(0.3)
      }
    )

    it.each(['text-body-sm', 'text-body-lg'])(
      'keeps the label still when the spinner replaces the dot, in %s (A9-V36-2)',
      (size) => {
        expect(inLine(true, size).offset).toBeCloseTo(inLine(false, size).offset, 1)
      }
    )

    it('keeps the dot beside the label when a row stretches it', () => {
      const { getByTestId } = render(() =>
        h('div', { style: 'display: flex; height: 48px' }, h(StatusIndicator, { label: 'Active' }))
      )
      const middle = (id: string) => {
        const box = getByTestId(id).getBoundingClientRect()
        return box.top + box.height / 2
      }
      expect(middle('status-indicator__dot')).toBeCloseTo(middle('status-indicator__label'), 0)
      expect(middle('status-indicator__label')).toBeCloseTo(middle('status-indicator'), 0)
    })

    it('truncates its label in a narrow box', () => {
      const { getByTestId } = render(() =>
        h('div', { style: 'width: 80px' }, h(StatusIndicator, { label: 'Waiting for the origin' }))
      )
      expect(getByTestId('status-indicator').getBoundingClientRect().width).toBeLessThanOrEqual(
        80.5
      )
      const label = getByTestId('status-indicator__label')
      expect(label.scrollWidth).toBeGreaterThan(label.clientWidth)
    })
  })
})
