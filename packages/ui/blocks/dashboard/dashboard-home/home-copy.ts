import type { HomeDashboardMetricId } from './dashboard-home.vue'

export const HOME_COPY = {
  dataTransferred: 'Data transferred',
  dataTransferredHint: 'Total bytes delivered across all your resources.',
  requestsPerSecond: 'Requests per second',
  requestsPerSecondHint: 'Average requests handled per second in the selected window.',
  bandwidthSaving: 'Bandwidth saving',
  bandwidthSavingHint: 'Bytes served from cache instead of your origin.',
  dataOffload: 'Data offload',
  dataOffloadHint: 'Share of traffic served from cache instead of your origin.',
  projects: 'Projects',
  resources: 'Resources',
  domains: 'Domains',
  recents: 'Recents',
  loadError: "Couldn't load your usage and resources.",
  retry: 'Retry'
}

export type HomeCopy = typeof HOME_COPY

const METRIC_KEYS = {
  'data-transferred': 'dataTransferred',
  'requests-per-second': 'requestsPerSecond',
  'bandwidth-saving': 'bandwidthSaving',
  'data-offload': 'dataOffload'
} as const satisfies Record<HomeDashboardMetricId, keyof HomeCopy>

export const metricCopy = (copy: HomeCopy, id: HomeDashboardMetricId) => {
  const key = METRIC_KEYS[id]
  return { label: copy[key], hint: copy[`${key}Hint`] }
}
