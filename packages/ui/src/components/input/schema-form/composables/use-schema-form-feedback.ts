import { type ComputedRef, reactive, shallowRef, watch } from 'vue'

import { moveKeys, type SchemaFormPathMove } from '../lib/schema-paths'

export interface UseSchemaFormFeedbackOptions {
  value: ComputedRef<Record<string, unknown>>
  valueAt: (path: string) => unknown
  errors: () => Record<string, string>
}

export interface UseSchemaFormFeedbackReturn {
  serverErrorOf: (path: string) => string
  dismiss: (path: string) => void
  touch: (path: string) => void
  isTouched: (path: string) => boolean
  draftOf: (path: string) => string | undefined
  keepDraft: (path: string, text: string, parsed: unknown) => void
  dropDraft: (path: string) => void
  moveFeedback: (move: SchemaFormPathMove) => void
  clearFeedback: () => void
}

const snapshot = (value: unknown) => JSON.stringify(value ?? null)

export function useSchemaFormFeedback(
  options: UseSchemaFormFeedbackOptions
): UseSchemaFormFeedbackReturn {
  const touched = reactive(new Map<string, true>())
  const dismissed = reactive(new Map<string, true>())
  const drafts = reactive(new Map<string, { text: string; snapshot: string }>())
  const movedErrors = shallowRef<Map<string, string> | null>(null)

  watch(
    options.value,
    () => {
      for (const [path, draft] of drafts) {
        if (snapshot(options.valueAt(path)) !== draft.snapshot) drafts.delete(path)
      }
    },
    { deep: true }
  )

  watch(
    options.errors,
    () => {
      movedErrors.value = null
      dismissed.clear()
    },
    { deep: true }
  )

  const serverErrorOf = (path: string) => {
    if (dismissed.has(path)) return ''
    const moved = movedErrors.value
    return (moved ? moved.get(path) : options.errors()[path]) ?? ''
  }

  const moveFeedback = (move: SchemaFormPathMove) => {
    const errors = new Map(movedErrors.value ?? Object.entries(options.errors()))
    moveKeys(errors, move)
    movedErrors.value = errors
    moveKeys(touched, move)
    moveKeys(dismissed, move)
    moveKeys(drafts, move)
  }

  return {
    serverErrorOf,
    dismiss: (path) => void dismissed.set(path, true),
    touch: (path) => void touched.set(path, true),
    isTouched: (path) => touched.has(path),
    draftOf: (path) => drafts.get(path)?.text,
    keepDraft: (path, text, parsed) => void drafts.set(path, { text, snapshot: snapshot(parsed) }),
    dropDraft: (path) => void drafts.delete(path),
    moveFeedback,
    clearFeedback: () => {
      touched.clear()
      drafts.clear()
    }
  }
}
