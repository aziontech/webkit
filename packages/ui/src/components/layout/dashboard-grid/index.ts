import DashboardGridRoot from './dashboard-grid.vue'
import DashboardGridItem from './dashboard-grid-item/dashboard-grid-item.vue'

const DashboardGrid = Object.assign(DashboardGridRoot, {
  Item: DashboardGridItem
})

export default DashboardGrid
export { DashboardGridItem }
export { useDashboardGridContext } from './composables/use-dashboard-grid-context'
export type { DashboardGridProps } from './dashboard-grid.vue'
export type { DashboardGridItemProps } from './dashboard-grid-item/dashboard-grid-item.vue'
export type {
  DashboardGridContext,
  DashboardGridLayoutItem,
  DashboardGridMoveDirection
} from './injection-key'
