import './reflow.css'
import '@aziontech/icons/azionicons'
import '../styles.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'

import Pagination from '../components/data/pagination/pagination.vue'

function host(dir: 'rtl' | 'ltr'): HTMLElement {
  const container = document.createElement('div')
  container.setAttribute('dir', dir)
  document.body.appendChild(container)
  return container
}

const scaleOf = (el: Element | null) => (el ? getComputedStyle(el).scale : 'missing')

afterEach(() => {
  document.body.querySelectorAll(':scope > div[dir]').forEach((el) => el.remove())
})

describe('directional icons follow the nearest dir, not any rtl ancestor', () => {
  it('the stylesheet mirrors a directional glyph under rtl and leaves it inside a nested ltr island', () => {
    const page = host('rtl')
    page.innerHTML = `
      <i data-probe="rtl-chevron" class="az az-chevron-left"></i>
      <i data-probe="rtl-send" class="az az-send"></i>
      <div dir="ltr">
        <i data-probe="ltr-chevron" class="az az-chevron-left"></i>
        <i data-probe="ltr-send" class="az az-send"></i>
      </div>`
    const probe = (name: string) => page.querySelector(`[data-probe="${name}"]`)
    expect(scaleOf(probe('rtl-chevron'))).toBe('-1 1')
    expect(scaleOf(probe('rtl-send'))).toBe('-1 1')
    expect(scaleOf(probe('ltr-chevron'))).toBe('none')
    expect(scaleOf(probe('ltr-send'))).toBe('none')
  })

  it('the rtl: variant matches the nearest dir, so Pagination chevrons point the right way in an ltr island', () => {
    const page = host('rtl')
    const island = document.createElement('div')
    island.setAttribute('dir', 'ltr')
    page.appendChild(island)
    const { container } = render(
      { render: () => h(Pagination, { total: 120, pageSize: 10 }) },
      { container: island }
    )
    const previous = container.querySelector('.az-chevron-left')
    const next = container.querySelector('.az-chevron-right')
    expect(previous?.classList.contains('rtl:-scale-x-100')).toBe(true)
    expect(scaleOf(previous)).toBe('none')
    expect(scaleOf(next)).toBe('none')
  })

  it('the same Pagination mirrors its chevrons directly under rtl', () => {
    const page = host('rtl')
    const { container } = render(
      { render: () => h(Pagination, { total: 120, pageSize: 10 }) },
      { container: page.appendChild(document.createElement('div')) }
    )
    expect(scaleOf(container.querySelector('.az-chevron-left'))).toBe('-1 1')
    expect(scaleOf(container.querySelector('.az-chevron-right'))).toBe('-1 1')
  })
})
