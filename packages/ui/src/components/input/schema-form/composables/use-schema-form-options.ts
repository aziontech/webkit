import { type ComputedRef, onScopeDispose, reactive, watch } from 'vue'

import type { SchemaFormOptionState } from '../injection-key'
import { moveKeys, type SchemaFormPathMove } from '../lib/schema-paths'
import type { SchemaFormNode } from '../schema'

export interface UseSchemaFormOptionsReturn {
  optionStates: Map<string, SchemaFormOptionState>
  searchOptions: (node: SchemaFormNode, query: string) => void
  reloadOptions: (node: SchemaFormNode) => void
  moveOptions: (move: SchemaFormPathMove) => void
}

interface PendingSearch {
  node: SchemaFormNode
  timer: ReturnType<typeof setTimeout>
}

async function loadInto(state: SchemaFormOptionState, node: SchemaFormNode, query: string) {
  if (!node.load) return
  state.request += 1
  const request = state.request
  state.query = query
  state.loading = true
  state.failed = false
  try {
    const list = await node.load(query)
    if (state.request === request) state.options = Array.isArray(list) ? list : []
  } catch {
    if (state.request === request) {
      state.options = []
      state.failed = true
    }
  } finally {
    if (state.request === request) state.loading = false
  }
}

export function useSchemaFormOptions(
  leaves: ComputedRef<SchemaFormNode[]>
): UseSchemaFormOptionsReturn {
  const optionStates = reactive(new Map<string, SchemaFormOptionState>())
  const searches = new Map<string, PendingSearch>()

  const loadOptions = (node: SchemaFormNode, query: string) => {
    if (!node.load) return
    if (!optionStates.has(node.path))
      optionStates.set(node.path, {
        options: [],
        loading: false,
        failed: false,
        request: 0,
        query: ''
      })
    return loadInto(optionStates.get(node.path) as SchemaFormOptionState, node, query)
  }

  const searchOptions = (node: SchemaFormNode, query: string) => {
    clearTimeout(searches.get(node.path)?.timer)
    const search: PendingSearch = {
      node,
      timer: setTimeout(() => {
        searches.delete(search.node.path)
        void loadOptions(search.node, query)
      }, 250)
    }
    searches.set(node.path, search)
  }

  const reloadOptions = (node: SchemaFormNode) => {
    void loadOptions(node, optionStates.get(node.path)?.query ?? '')
  }

  const moveOptions = (move: SchemaFormPathMove) => {
    for (const search of searches.values()) {
      const path = move(search.node.path)
      if (path === null) clearTimeout(search.timer)
      else search.node = { ...search.node, path }
    }
    moveKeys(searches, move)
    moveKeys(optionStates, move)
  }

  watch(
    leaves,
    (list) => {
      for (const node of list) {
        if (node.load && !optionStates.has(node.path)) void loadOptions(node, '')
      }
    },
    { immediate: true }
  )

  onScopeDispose(() => {
    for (const { timer } of searches.values()) clearTimeout(timer)
    searches.clear()
  })

  return { optionStates, searchOptions, reloadOptions, moveOptions }
}
