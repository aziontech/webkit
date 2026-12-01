function idle(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof globalThis.requestIdleCallback === 'function')
      globalThis.requestIdleCallback(() => resolve(), { timeout: 2000 })
    else globalThis.setTimeout(resolve, 0)
  })
}

export function afterIdle<T>(load: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | undefined
  return () => {
    if (typeof window === 'undefined') return load()
    pending ??= idle().then(load)
    return pending
  }
}
