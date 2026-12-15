import { type ComputedRef, inject, type InjectionKey, type Ref } from 'vue'

import type { FunctionEditorValues } from '../blocks/edit-function.vue'
import type { FunctionRecord } from './functions'

export interface FunctionPageContext {
  record: ComputedRef<FunctionRecord>
  saving: Readonly<Ref<boolean>>
  dirtyTab: Ref<string>
  save: (values: FunctionEditorValues) => void
}

export const FunctionPageInjectionKey: InjectionKey<FunctionPageContext> = Symbol('FunctionPage')

export function useFunctionPage(): FunctionPageContext {
  const context = inject(FunctionPageInjectionKey, null)
  if (!context) throw new Error('useFunctionPage must be used within the function page.')
  return context
}
