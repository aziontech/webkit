let building = false

export function cacheSourceReads(): void {
  building = true
}

export function oncePerBuild<T>(read: () => T): () => T {
  let cached: { value: T } | null = null
  return () => {
    if (!building) return read()
    cached ??= { value: read() }
    return cached.value
  }
}
