import type { Ref } from 'vue'

import type { ReferenceLabelId, ReferenceLabelOption } from '../use-reference-labels'

export interface LookupStore {
  answers: Ref<ReadonlyMap<string, string>>
  missing: Ref<ReadonlySet<string>>
  failed: Ref<ReadonlySet<string>>
  lastError: Ref<unknown>
}

export const keyOf = (id: ReferenceLabelId | null | undefined): string =>
  id === null || id === undefined ? '' : String(id)

export const without = (set: ReadonlySet<string>, ids: readonly string[]): ReadonlySet<string> => {
  const next = new Set(set)
  for (const id of ids) next.delete(id)
  return next
}

export function mergeAnswer(
  store: LookupStore,
  asked: readonly string[],
  result: readonly ReferenceLabelOption[]
): void {
  const wanted = new Set(asked)
  const named = new Map<string, string>()
  for (const option of result) {
    const key = keyOf(option.id)
    const label = option.label?.trim() ?? ''
    if (wanted.has(key) && !named.has(key) && label) named.set(key, label)
  }
  const answers = new Map(store.answers.value)
  const missing = new Set(store.missing.value)
  for (const id of asked) {
    const label = named.get(id)
    if (label) {
      answers.set(id, label)
      missing.delete(id)
    } else {
      answers.delete(id)
      missing.add(id)
    }
  }
  store.answers.value = answers
  store.missing.value = missing
  store.failed.value = without(store.failed.value, asked)
}

export function failAnswer(store: LookupStore, asked: readonly string[], cause: unknown): void {
  const failed = new Set(store.failed.value)
  for (const id of asked) if (!store.answers.value.has(id)) failed.add(id)
  store.failed.value = failed
  store.lastError.value = cause
}
