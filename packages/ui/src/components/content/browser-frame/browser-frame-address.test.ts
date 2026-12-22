import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import BrowserFrame from './browser-frame.vue'

describe('BrowserFrame', () => {
  describe('address', () => {
    it('gives the truncated address a line box taller than its glyphs', () => {
      const { getByTestId } = render(BrowserFrame, { props: { address: 'https://www.azion.com' } })
      const pill = getByTestId('browser-frame__address')
      const head = pill.querySelector('.truncate') as HTMLElement
      const fontSize = Number.parseFloat(getComputedStyle(head).fontSize)
      expect(head.clientHeight).toBeGreaterThanOrEqual(fontSize * 1.4)
      expect(pill.getBoundingClientRect().height).toBe(28)
    })
  })
})
