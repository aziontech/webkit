import {
  beginColumnDrag,
  COLUMN_DRAG_THRESHOLD,
  type ColumnDrag,
  scrollColumnDrag,
  settleColumnDrag,
  suppressNextClick,
  updateColumnDrag
} from './column-move'

export { gripOf, slideColumns } from './column-move'

export interface ColumnDragStart {
  table: HTMLElement
  head: HTMLElement
  startX: number
}

export interface ColumnDragHooks {
  drop: (event: KeyboardEvent | PointerEvent, toId: string) => Promise<void>
  cancel: () => void
  end: () => void
}

interface Session extends ColumnDragStart {
  drag: ColumnDrag | null
  frame: number
  live: boolean
}

interface Handlers {
  move: (event: PointerEvent) => void
  up: (event: PointerEvent) => void
  cancel: (event: PointerEvent) => void
  keydown: (event: KeyboardEvent) => void
}

const listenWindow = (on: boolean, handlers: Handlers): void => {
  const body = globalThis.document.body
  const win = globalThis.window
  if (on) {
    win.addEventListener('pointermove', handlers.move)
    win.addEventListener('pointerup', handlers.up)
    win.addEventListener('pointercancel', handlers.cancel)
    win.addEventListener('keydown', handlers.keydown, true)
  } else {
    win.removeEventListener('pointermove', handlers.move)
    win.removeEventListener('pointerup', handlers.up)
    win.removeEventListener('pointercancel', handlers.cancel)
    win.removeEventListener('keydown', handlers.keydown, true)
  }
  body.style.userSelect = on ? 'none' : ''
  if (!on) body.style.removeProperty('cursor')
}

const advance = (session: Session, event: PointerEvent): boolean => {
  if ((event.buttons & 1) === 0) return false
  if (!session.drag) {
    if (Math.abs(event.clientX - session.startX) < COLUMN_DRAG_THRESHOLD) return true
    session.drag = beginColumnDrag(session.table, session.head, session.startX)
    if (!session.drag) return false
    globalThis.document.body.style.cursor = 'grabbing'
  }
  event.preventDefault()
  session.drag.pointerX = event.clientX
  updateColumnDrag(session.drag)
  return true
}

const finish = (
  session: Session,
  hooks: ColumnDragHooks,
  event: KeyboardEvent | PointerEvent,
  moved: boolean
): void => {
  if (!session.drag) return hooks.end()
  suppressNextClick(session.table)
  settleColumnDrag(session.drag, moved, async (toId) => {
    if (toId) await hooks.drop(event, toId)
    else if (!moved) hooks.cancel()
    hooks.end()
  })
}

export const startColumnDrag = (start: ColumnDragStart, hooks: ColumnDragHooks): (() => void) => {
  const session: Session = { ...start, drag: null, frame: 0, live: true }
  const tick = (): void => {
    if (!session.live) return
    if (session.drag) scrollColumnDrag(session.drag)
    session.frame = globalThis.requestAnimationFrame(tick)
  }
  const stop = (): void => {
    if (!session.live) return
    session.live = false
    globalThis.cancelAnimationFrame(session.frame)
    listenWindow(false, handlers)
  }
  const end = (event: KeyboardEvent | PointerEvent, moved: boolean): void => {
    if (!session.live) return
    stop()
    finish(session, hooks, event, moved)
  }
  const handlers: Handlers = {
    move: (event) => {
      if (!advance(session, event)) end(event, false)
    },
    up: (event) => end(event, true),
    cancel: (event) => end(event, false),
    keydown: (event) => {
      if (event.key !== 'Escape' || !session.drag) return
      event.preventDefault()
      event.stopPropagation()
      end(event, false)
    }
  }
  listenWindow(true, handlers)
  tick()
  return stop
}
