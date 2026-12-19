import { onScopeDispose } from 'vue'

import { failAnswer, type LookupStore, mergeAnswer } from '../lib/lookup-store'
import type { UseReferenceLabelsOptions } from '../use-reference-labels'

export interface UseReferenceLookupsReturn {
  enqueue: (ids: readonly string[]) => void
  restart: (ids: string[]) => Promise<void>
}

export function useReferenceLookups(
  options: UseReferenceLabelsOptions,
  store: LookupStore
): UseReferenceLookupsReturn {
  const controllers = new Set<AbortController>()
  const inFlight = new Set<string>()
  const queued = new Set<string>()
  let generation = 0

  const run = async (asked: string[], runGeneration: number): Promise<void> => {
    const load = options.load
    if (!load) return
    const controller = new AbortController()
    controllers.add(controller)
    try {
      const result = await load(asked, { signal: controller.signal })
      if (runGeneration === generation && !controller.signal.aborted)
        mergeAnswer(store, asked, result)
    } catch (cause) {
      if (runGeneration === generation && !controller.signal.aborted)
        failAnswer(store, asked, cause)
    } finally {
      controllers.delete(controller)
      if (runGeneration === generation) for (const id of asked) inFlight.delete(id)
    }
  }

  const flush = (): void => {
    const asked = [...queued]
    queued.clear()
    if (asked.length) void run(asked, generation)
  }

  const enqueue = (ids: readonly string[]): void => {
    const fresh = ids.filter((id) => !inFlight.has(id))
    if (!fresh.length) return
    const first = queued.size === 0
    for (const id of fresh) {
      inFlight.add(id)
      queued.add(id)
    }
    if (first) queueMicrotask(flush)
  }

  const restart = (ids: string[]): Promise<void> => {
    generation += 1
    for (const controller of controllers) controller.abort()
    inFlight.clear()
    queued.clear()
    for (const id of ids) inFlight.add(id)
    return ids.length ? run(ids, generation) : Promise.resolve()
  }

  onScopeDispose(() => {
    generation += 1
    for (const controller of controllers) controller.abort()
  })

  return { enqueue, restart }
}
