import type { CodeEditorMarker } from '@aziontech/ui/code-editor'
import { computed, type ComputedRef } from 'vue'

import type { QueryEditorCopy } from './view-query-editor.query-editor-copy'
import type { QueryEditorResult } from './view-query-editor.types'

/** What the results read. */
export interface QueryEditorResultsSource {
  /** The query is running. */
  readonly running: boolean
  /** What the last query answered. */
  readonly result?: QueryEditorResult | null
}

/** What the editor shows of the last query. */
export interface UseQueryEditorResultsReturn {
  /** The last answer; null while a query runs. */
  results: ComputedRef<QueryEditorResult | null>
  /** The line of the query the answer blames. */
  markers: ComputedRef<CodeEditorMarker[]>
  /** The sentence screen readers hear when the answer changes. */
  status: ComputedRef<string>
}

export function useQueryEditorResults(
  source: QueryEditorResultsSource,
  copy: ComputedRef<QueryEditorCopy>
): UseQueryEditorResultsReturn {
  const results = computed(() => (source.running ? null : (source.result ?? null)))

  const markers = computed<CodeEditorMarker[]>(() =>
    results.value?.type === 'error' && results.value.line
      ? [{ line: results.value.line, severity: 'danger', message: results.value.text }]
      : []
  )

  const status = computed(() => {
    if (source.running) return copy.value.runningQuery
    if (!results.value) return ''
    if (results.value.type !== 'rows') return results.value.text
    return copy.value.rowsReturned(results.value.rows.length)
  })

  return { results, markers, status }
}
