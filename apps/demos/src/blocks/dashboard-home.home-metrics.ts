import { HOME_COPY, metricCopy } from './dashboard-home.home-copy'
import type { HomeDashboardMetricId } from './dashboard-home.vue'

/** The fixed part of one usage tile. */
export interface HomeMetricDefinition {
  /** The tile key. */
  id: HomeDashboardMetricId
  /** The tile label. */
  label: string
  /** The unit after the figure. */
  unit: string
  /** One sentence that defines the figure. */
  hint: string
}

export const homeMetricDefinitions: HomeMetricDefinition[] = [
  { id: 'data-transferred', unit: 'GB', ...metricCopy(HOME_COPY, 'data-transferred') },
  { id: 'requests-per-second', unit: '/s', ...metricCopy(HOME_COPY, 'requests-per-second') },
  { id: 'bandwidth-saving', unit: 'GB', ...metricCopy(HOME_COPY, 'bandwidth-saving') },
  { id: 'data-offload', unit: '%', ...metricCopy(HOME_COPY, 'data-offload') }
]
