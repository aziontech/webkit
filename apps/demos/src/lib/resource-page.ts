import { inject, type InjectionKey, type Ref } from 'vue'

import type { ResourceDetailTab } from '../blocks/resource-detail.vue'

export interface ResourcePageContext {
  tab: Ref<ResourceDetailTab>
  dirty: Ref<boolean>
}

export const ResourcePageInjectionKey: InjectionKey<ResourcePageContext> = Symbol('ResourcePage')

export function useResourcePage(): ResourcePageContext {
  const context = inject(ResourcePageInjectionKey, null)
  if (!context) throw new Error('useResourcePage must be used within the resource page.')
  return context
}
