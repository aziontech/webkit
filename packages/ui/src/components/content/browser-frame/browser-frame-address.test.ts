import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import BrowserFrame from './browser-frame.vue'

describe('BrowserFrame', () => {
  describe('address', () => {
    it('keeps a long address on one line inside its pill, clear of the copy button', () => {
      const address = 'https://www.azion.com/en/documentation/products/build/applications/rules'
      const { getByTestId } = render(BrowserFrame, {
        props: { address },
        attrs: { style: { width: '320px' } }
      })
      const pill = getByTestId('browser-frame__address')
      const value = pill.querySelector('[data-slot=copy-text-value]') as HTMLElement
      const fontSize = Number.parseFloat(getComputedStyle(value).fontSize)
      expect(value.clientHeight).toBeGreaterThanOrEqual(fontSize * 1.4)
      expect(value.firstElementChild!.getClientRects()).toHaveLength(1)
      expect(value.scrollWidth).toBeGreaterThan(value.clientWidth)
      expect(value.getBoundingClientRect().right).toBeLessThanOrEqual(
        getByTestId('browser-frame__copy').getBoundingClientRect().left + 1
      )
      expect(pill.getBoundingClientRect().height).toBe(28)
    })
  })
})
