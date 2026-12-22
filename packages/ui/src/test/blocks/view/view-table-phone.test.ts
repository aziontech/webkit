import '../../reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { type Component, h } from 'vue'

import { sampleResources } from '../../../../blocks/view/view-table/sample'
import ViewTable from '../../../../blocks/view/view-table/view-table.vue'

const rowHeight = async (props: Record<string, unknown>) => {
  const { container, unmount } = render(() =>
    h('div', { style: 'width: 390px' }, h(ViewTable as Component, props))
  )
  const row = await waitFor(() => {
    const found = container.querySelector('tbody tr')
    expect(found).toBeTruthy()
    return found!
  })
  const { height } = row.getBoundingClientRect()
  unmount()
  return height
}

describe('view/view-table on a phone (styled)', () => {
  it('draws a loading row as tall as a loaded row', async () => {
    const loading = await rowHeight({ loading: true })
    const loaded = await rowHeight({ resources: sampleResources })
    expect(Math.abs(loading - loaded)).toBeLessThanOrEqual(1)
  })
})
