import { HOME_COPY, type HomeCopy, type HomeDefaultMetricId, metricCopy } from './dashboard-home.home-copy'
import type { HomeDashboardTile } from './dashboard-home.vue'

/** The fixed part of one usage tile. */
export type HomeMetricDefinition = HomeDashboardTile

export const MAX_HOME_TILES = 5

const DEFAULT_TILES: { id: HomeDefaultMetricId; unit: string }[] = [
  { id: 'data-transferred', unit: 'GB' },
  { id: 'requests-per-second', unit: '/s' },
  { id: 'bandwidth-saving', unit: 'GB' },
  { id: 'data-offload', unit: '%' }
]

export const homeMetricTiles = (copy: HomeCopy): HomeMetricDefinition[] =>
  DEFAULT_TILES.map((tile) => ({ ...tile, ...metricCopy(copy, tile.id) }))

export const homeMetricDefinitions: HomeMetricDefinition[] = homeMetricTiles(HOME_COPY)
