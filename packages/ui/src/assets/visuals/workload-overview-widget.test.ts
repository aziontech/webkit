import '../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'

import { WORKLOAD_OVERVIEW_FACTS } from '../../components/content/console-mockup/lib/workload-overview-data'
import WorkloadOverviewWidget from './workload-overview-widget.vue'

describe('WorkloadOverviewWidget (styled)', () => {
  it.each(['ltr', 'rtl'])(
    'truncates the hostname before the Visit button at phone width (%s)',
    (dir) => {
      const { getAllByText, getByText } = render(() =>
        h('div', { dir, style: 'width: 390px' }, [h(WorkloadOverviewWidget)])
      )
      const hostname = getAllByText(WORKLOAD_OVERVIEW_FACTS.domain)[0]!
      const visit = getByText('Visit').closest('button') as HTMLElement
      const name = hostname.getBoundingClientRect()
      const button = visit.getBoundingClientRect()
      const column = (hostname.closest('.flex-1') as HTMLElement).getBoundingClientRect()
      expect(name.left).toBeGreaterThanOrEqual(column.left - 0.5)
      expect(name.right).toBeLessThanOrEqual(column.right + 0.5)
      if (dir === 'ltr') expect(name.right).toBeLessThanOrEqual(button.left)
      else expect(name.left).toBeGreaterThanOrEqual(button.right)
      expect(getComputedStyle(hostname).textOverflow).toBe('ellipsis')
    }
  )
})
