import { defineAsyncComponent } from 'vue'

export const LazyTableHeadCellGrip = defineAsyncComponent(
  () => import('../parts/table-head-cell-grip.vue')
)
