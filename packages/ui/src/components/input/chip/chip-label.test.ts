import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Chip from './chip.vue'

describe('Chip', () => {
  it.each([
    ['small', 24],
    ['medium', 32]
  ] as const)('leaves room for the descenders at %s and keeps its height', (size, height) => {
    const { getByTestId } = render(Chip, { props: { label: 'Staging', size } })
    const label = getByTestId('chip__label')
    const fontSize = Number.parseFloat(getComputedStyle(label).fontSize)

    expect(label.getBoundingClientRect().height).toBeGreaterThanOrEqual(fontSize * 1.4)
    expect(getByTestId('chip').getBoundingClientRect().height).toBe(height)
  })
})
