import './reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import ButtonGroup from '../components/action/button-group/button-group.vue'
import { parkPointerForTest } from './park-pointer'

const fillOf = (el: Element) => getComputedStyle(el).backgroundColor

describe('ButtonGroup pressed toggle', () => {
  it.each(['ghost', 'outline', 'contained'] as const)(
    'fills a pressed toggle of the %s group apart from an unpressed one',
    async (variant) => {
      await parkPointerForTest()
      const view = render(ButtonGroup, {
        props: {
          variant,
          ariaLabel: 'Log tools',
          items: [
            { id: 'wrap', type: 'toggle', label: 'Wrap', icon: 'az az-menu', pressed: true },
            { id: 'follow', type: 'toggle', label: 'Follow', icon: 'az az-menu', pressed: false }
          ]
        }
      })
      const pressed = fillOf(view.getByRole('button', { name: 'Wrap' }))
      expect(pressed).not.toBe(fillOf(view.getByRole('button', { name: 'Follow' })))
      expect(pressed).not.toBe('rgba(0, 0, 0, 0)')
    }
  )
})
