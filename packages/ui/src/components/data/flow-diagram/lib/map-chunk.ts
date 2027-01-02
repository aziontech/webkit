import { defineAsyncComponent } from 'vue'

import FlowDiagramPending from '../parts/flow-diagram-pending.vue'

export const FlowDiagramMap = defineAsyncComponent({
  loader: () => import('../parts/flow-diagram-map.vue'),
  loadingComponent: FlowDiagramPending,
  errorComponent: FlowDiagramPending,
  delay: 0
})
