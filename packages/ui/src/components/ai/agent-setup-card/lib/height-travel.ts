import type { Ref } from 'vue'

const SETTLE_MS = 300

type BoxRef = Ref<HTMLElement | null>

function isMoving(box: HTMLElement | null): boolean {
  return box?.dataset['resizing'] !== undefined
}

export function createHeightTravel(boxEl: BoxRef, reduced: Readonly<Ref<boolean>>) {
  let fallback: ReturnType<typeof setTimeout> | null = null
  let frame = 0
  let settled = 0
  let width = 0
  function release(): void {
    if (fallback !== null) clearTimeout(fallback)
    fallback = null
    if (frame !== 0) cancelAnimationFrame(frame)
    frame = 0
    const box = boxEl.value
    if (!box) return
    box.style.gridTemplateRows = ''
    delete box.dataset['resizing']
  }

  function arm(): void {
    if (fallback !== null) clearTimeout(fallback)
    fallback = setTimeout(release, SETTLE_MS)
  }

  function onTransitionend(event: TransitionEvent): void {
    if (event.target === boxEl.value && event.propertyName === 'grid-template-rows') release()
  }
  function travel(from: number): void {
    const box = boxEl.value
    if (!box) return
    if (isMoving(boxEl.value)) {
      box.style.gridTemplateRows = `${settled}px`
      arm()
      return
    }
    box.dataset['resizing'] = ''
    box.style.gridTemplateRows = `${from}px`
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        frame = 0
        box.style.gridTemplateRows = `${settled}px`
        arm()
      })
    })
  }

  function onResize(entries: ResizeObserverEntry[]): void {
    const entry = entries[0]
    if (!entry) return
    const nextHeight = Math.round(entry.contentRect.height)
    const nextWidth = Math.round(entry.contentRect.width)
    const from = settled
    const sameWidth = nextWidth === width
    settled = nextHeight
    width = nextWidth
    if (from === 0 || nextHeight === from) return
    if (sameWidth && !reduced.value) return travel(from)
    if (isMoving(boxEl.value)) release()
  }

  function reset(): void {
    release()
    settled = 0
    width = 0
  }
  return { release, reset, onResize, onTransitionend }
}
