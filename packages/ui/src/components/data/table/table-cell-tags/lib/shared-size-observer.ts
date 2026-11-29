const jobs = new WeakMap<Element, () => void>()
const pending = new Set<() => void>()
let sizeObserver: ResizeObserver | null = null
let frame = 0

const flush = (): void => {
  frame = 0
  const due = [...pending]
  pending.clear()
  for (const job of due) job()
}

const schedule = (job: () => void): void => {
  pending.add(job)
  if (!frame) frame = globalThis.requestAnimationFrame(flush)
}

export function watchSize(el: Element, job: () => void): void {
  if (typeof ResizeObserver === 'undefined') return
  sizeObserver ??= new ResizeObserver((entries) => {
    for (const entry of entries) {
      const due = jobs.get(entry.target)
      if (due) schedule(due)
    }
  })
  jobs.set(el, job)
  sizeObserver.observe(el)
}

export function unwatchSize(el: Element, job: () => void): void {
  jobs.delete(el)
  pending.delete(job)
  sizeObserver?.unobserve(el)
}
