import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import ServiceMonitoring from '../../../../blocks/dashboard/dashboard-service-monitoring/dashboard-service-monitoring.vue'
import { monitoringSample } from './sample-props'

afterEach(() => {
  cleanup()
  document.body.style.margin = ''
})

describe('dashboard/dashboard-service-monitoring on a phone', () => {
  it('keeps its own scroller the only one: the document never scrolls past the viewport', async () => {
    await page.viewport(390, 844)
    document.body.style.margin = '0'
    const view = render(ServiceMonitoring, { props: monitoringSample })
    await expect.element(view.getByRole('heading', { level: 1 })).toBeVisible()
    expect(document.documentElement.scrollHeight).toBeLessThanOrEqual(window.innerHeight + 1)
  })
})
