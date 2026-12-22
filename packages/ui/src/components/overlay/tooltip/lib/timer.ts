export interface Timer {
  start: (run: () => void, wait: number) => void
  clear: () => void
  isPending: () => boolean
}

export function createTimer(): Timer {
  let id: ReturnType<typeof setTimeout> | undefined

  function clear() {
    clearTimeout(id)
    id = undefined
  }

  function start(run: () => void, wait: number) {
    clear()
    id = setTimeout(() => {
      id = undefined
      run()
    }, wait)
  }

  return { start, clear, isPending: () => id !== undefined }
}
