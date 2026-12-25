import type { Ref } from 'vue'

import type {
  ReferenceLabelId,
  ReferenceLabelOption,
  ReferenceLabelState
} from '../use-reference-labels'
import { keyOf, type LookupStore } from './lookup-store'

export interface ReferenceResolverInput {
  known: Readonly<Ref<ReadonlyMap<string, string>>>
  store: LookupStore
  waiting: () => boolean
  canLoad: boolean
  unknownText: (id: string) => string
  unavailableText: (id: string) => string
}

export interface ReferenceResolver {
  stateOf: (id: ReferenceLabelId | null | undefined) => ReferenceLabelState
  labelOf: (id: ReferenceLabelId | null | undefined) => string
}

export function namesOf(options: readonly ReferenceLabelOption[] | undefined): Map<string, string> {
  const names = new Map<string, string>()
  for (const option of options ?? []) {
    const key = keyOf(option.id)
    const label = option.label?.trim() ?? ''
    if (key && label && !names.has(key)) names.set(key, label)
  }
  return names
}

export function createResolver(input: ReferenceResolverInput): ReferenceResolver {
  const { known, store } = input
  const stateOf = (id: ReferenceLabelId | null | undefined): ReferenceLabelState => {
    const key = keyOf(id)
    if (!key) return 'none'
    if (known.value.has(key)) return 'resolved'
    if (input.waiting()) return 'loading'
    if (store.answers.value.has(key)) return 'resolved'
    if (!input.canLoad || store.missing.value.has(key)) return 'missing'
    return store.failed.value.has(key) ? 'error' : 'loading'
  }
  const labelOf = (id: ReferenceLabelId | null | undefined): string => {
    const key = keyOf(id)
    const state = stateOf(id)
    if (state === 'resolved') return known.value.get(key) ?? store.answers.value.get(key) ?? key
    if (state === 'missing') return input.unknownText(key)
    if (state === 'error') return input.unavailableText(key)
    return key
  }
  return { stateOf, labelOf }
}
