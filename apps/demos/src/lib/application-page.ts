import { type ComputedRef, inject, type InjectionKey, type Ref } from 'vue'

import type { Application } from './applications'

export interface ApplicationPageContext {
  application: ComputedRef<Application>
  deploying: Readonly<Ref<boolean>>
  buildDirty: Ref<boolean>
  openDeploy: () => void
}

export const ApplicationPageInjectionKey: InjectionKey<ApplicationPageContext> =
  Symbol('ApplicationPage')

export function useApplicationPage(): ApplicationPageContext {
  const context = inject(ApplicationPageInjectionKey, null)
  if (!context) throw new Error('useApplicationPage must be used within the application page.')
  return context
}
