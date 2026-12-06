import type { HomeDashboardTile } from './dashboard-home.vue'

/** The fixed part of one usage tile. */
export type HomeMetricDefinition = HomeDashboardTile

export const MAX_HOME_TILES = 5

export const homeMetricDefinitions: HomeMetricDefinition[] = [
  {
    label: 'Data transferred',
    id: 'data-transferred',
    unit: 'GB',
    hint: 'Total bytes delivered across all your resources.'
  },
  {
    label: 'Requests per second',
    id: 'requests-per-second',
    unit: '/s',
    hint: 'Average requests handled per second in the selected window.'
  },
  {
    label: 'Bandwidth saving',
    id: 'bandwidth-saving',
    unit: 'GB',
    hint: 'Bytes served from cache instead of your origin.'
  },
  {
    label: 'Data offload',
    id: 'data-offload',
    unit: '%',
    hint: 'Share of traffic served from cache instead of your origin.'
  }
]
