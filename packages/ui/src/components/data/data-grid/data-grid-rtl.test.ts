import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import Default from '../../../../examples/data-grid/default.vue'

const hosts: HTMLElement[] = []

const mount = (dir: 'ltr' | 'rtl') => {
  const host = document.createElement('div')
  host.dir = dir
  host.style.width = '1200px'
  document.body.appendChild(host)
  hosts.push(host)
  return render(Default, { container: host })
}

const textBox = (el: Element): DOMRect => {
  const range = document.createRange()
  range.selectNodeContents(el)
  return range.getBoundingClientRect()
}

afterEach(() => {
  for (const host of hosts.splice(0)) host.remove()
})

describe('DataGrid', () => {
  describe('cell alignment', () => {
    for (const dir of ['ltr', 'rtl'] as const) {
      it(`keeps a value on its header's edge in ${dir}`, () => {
        const view = mount(dir)
        const start = (box: DOMRect): number => (dir === 'rtl' ? box.right : box.left)
        const end = (box: DOMRect): number => (dir === 'rtl' ? box.left : box.right)
        const name = view.getByTestId('data-grid__cell-0-name')
        const nameText = textBox(name.querySelector('bdi')!)
        const nameHead = textBox(
          view.getByRole('columnheader', { name: /Name/ }).querySelector('span')!
        )
        expect(Math.abs(start(nameText) - start(nameHead))).toBeLessThan(2)
        const seats = view.getByTestId('data-grid__cell-0-seats')
        const seatsText = textBox(seats.querySelector('bdi')!)
        expect(Math.abs(end(seatsText) - end(seats.getBoundingClientRect()))).toBeLessThan(16)
      })
    }
  })
})
