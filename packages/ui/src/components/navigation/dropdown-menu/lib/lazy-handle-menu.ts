import { defineAsyncComponent } from 'vue'

export const LazyHandleMenu = defineAsyncComponent(() => import('../parts/handle-menu.vue'))
