import {
  computed,
  getCurrentInstance,
  type MaybeRefOrGetter,
  onMounted,
  type Ref,
  shallowRef,
  toValue,
  watch
} from 'vue'

import * as en from '../../locales/en'
import { useTranslate } from '../use-translate'
import { useReferenceLookups } from './composables/use-reference-lookups'
import { keyOf, type LookupStore, without } from './lib/lookup-store'
import { createResolver, namesOf } from './lib/resolve'

export type ReferenceLabelId = string | number

export type ReferenceLabelState = 'none' | 'loading' | 'resolved' | 'missing' | 'error'

export interface ReferenceLabelOption {
  /** The id the option names; compared as a string. */
  id: ReferenceLabelId
  /** The name shown for the id. An empty label answers nothing. */
  label: string
}

export interface UseReferenceLabelsOptions {
  /** The ids the screen shows now; null, undefined and empty strings are no id. */
  ids: MaybeRefOrGetter<readonly (ReferenceLabelId | null | undefined)[]>
  /** What one id points at, lower case, from the app's own translated catalog. */
  noun: MaybeRefOrGetter<string>
  /** Names the page already holds; they answer first and are never fetched. */
  known?: MaybeRefOrGetter<readonly ReferenceLabelOption[]>
  /** The known names are still loading: unanswered ids stay loading and no lookup starts. */
  knownLoading?: MaybeRefOrGetter<boolean>
  /** Fetches the names of every id no other source answered, in one call per batch. */
  load?: (
    ids: string[],
    context: { signal: AbortSignal }
  ) => Promise<readonly ReferenceLabelOption[]>
}

export interface UseReferenceLabelsReturn {
  /** The text to show for an id: its name, the id while loading, or the unresolved text. */
  labelOf: (id: ReferenceLabelId | null | undefined) => string
  /** Where the id stands: none, loading, resolved, missing or error. */
  stateOf: (id: ReferenceLabelId | null | undefined) => ReferenceLabelState
  /** Some current id is loading. */
  loading: Readonly<Ref<boolean>>
  /** What the last failed lookup threw, while a current id is in error; null otherwise. */
  error: Readonly<Ref<unknown>>
  /** Looks up every current id again in one call; never rejects. */
  reload: () => Promise<void>
}

export function useReferenceLabels(options: UseReferenceLabelsOptions): UseReferenceLabelsReturn {
  const { t } = useTranslate({ referenceLabels: en.referenceLabels })
  const store: LookupStore = {
    answers: shallowRef<ReadonlyMap<string, string>>(new Map()),
    missing: shallowRef<ReadonlySet<string>>(new Set()),
    failed: shallowRef<ReadonlySet<string>>(new Set()),
    lastError: shallowRef<unknown>(null)
  }
  const mounted = shallowRef(false)
  const { enqueue, restart } = useReferenceLookups(options, store)

  const knownNames = computed<ReadonlyMap<string, string>>(() => namesOf(toValue(options.known)))
  const currentIds = computed<string[]>(() => [
    ...new Set((toValue(options.ids) ?? []).map(keyOf).filter(Boolean))
  ])
  const waiting = (): boolean => Boolean(toValue(options.knownLoading))
  const { stateOf, labelOf } = createResolver({
    known: knownNames,
    store,
    waiting,
    canLoad: Boolean(options.load),
    unknownText: (id) => t('referenceLabels.unknown', { noun: toValue(options.noun), id }),
    unavailableText: (id) => t('referenceLabels.unavailable', { id })
  })

  const unanswered = (): string[] => currentIds.value.filter((id) => !knownNames.value.has(id))

  const collect = (): void => {
    if (!mounted.value || !options.load || waiting()) return
    enqueue(unanswered().filter((id) => stateOf(id) === 'loading'))
  }

  const reload = async (): Promise<void> => {
    if (!mounted.value || !options.load || waiting()) return
    const ids = unanswered()
    store.missing.value = without(store.missing.value, ids)
    store.failed.value = without(store.failed.value, ids)
    await restart(ids)
  }

  watch([currentIds, knownNames, waiting], collect)
  if (getCurrentInstance() && typeof window !== 'undefined')
    onMounted(() => {
      mounted.value = true
      collect()
    })

  const loading = computed<boolean>(() => currentIds.value.some((id) => stateOf(id) === 'loading'))
  const error = computed<unknown>(() =>
    currentIds.value.some((id) => stateOf(id) === 'error') ? store.lastError.value : null
  )

  return { labelOf, stateOf, loading, error, reload }
}
