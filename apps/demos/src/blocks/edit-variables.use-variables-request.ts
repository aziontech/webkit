import { nextTick, readonly, type Ref, ref, watch } from 'vue'

export interface UseVariablesRequestOptions {
  /** The request is in flight. */
  busy: () => boolean
  /** Why the request failed; empty when it did not. */
  error: () => string
  /** The dialog or drawer the request runs from is open. */
  open: Ref<boolean>
}

export interface UseVariablesRequestReturn<T> {
  /** The failure shown in the dialog or drawer; cleared when it opens and on each run. */
  message: Readonly<Ref<string>>
  /** Starts a request: `emit` sends it, and `done` runs once it lands with no error. */
  run: (payload: T, emit: () => void, done: (payload: T) => void) => Promise<void>
  /** Clears the shown failure. */
  clear: () => void
}

export function useVariablesRequest<T>(
  options: UseVariablesRequestOptions
): UseVariablesRequestReturn<T> {
  const message = ref(options.open.value ? options.error() : '')
  let pending: { payload: T; done: (payload: T) => void } | null = null

  const settle = () => {
    const current = pending
    pending = null
    if (!current) return
    if (options.error()) {
      message.value = options.error()
      return
    }
    current.done(current.payload)
  }

  watch(options.error, (next) => {
    if (options.open.value) message.value = next
  })
  watch(options.busy, (now, was) => {
    if (was && !now) settle()
  })

  const run = async (payload: T, emit: () => void, done: (payload: T) => void) => {
    message.value = ''
    pending = { payload, done }
    emit()
    await nextTick()
    if (!options.busy()) settle()
  }

  const clear = () => {
    message.value = ''
    pending = null
  }

  return { message: readonly(message), run, clear }
}
