import {
  type Box,
  type ClearSpot,
  clearSpot,
  homeBox,
  isOver,
  sitsAtBottom
} from './lib/focus-clear-spot'

interface Piece {
  element: HTMLElement
  spot: ClearSpot | null
  height: number
  timer: ReturnType<typeof setTimeout> | undefined
}

const RETURN_MS = 600
const MODIFIERS = new Set(['Alt', 'AltGraph', 'Control', 'Meta', 'Shift'])
const POINTER_EVENTS = ['pointerdown', 'wheel', 'touchmove'] as const

const pieces = new Map<HTMLElement, Piece>()
let observer: ResizeObserver | undefined
let frame = 0
let byKeyboard = true
let revealed = false

const focusedControl = (): HTMLElement | null => {
  const active = document.activeElement
  if (!(active instanceof HTMLElement) || active === document.body) return null
  const option = document.getElementById(active.getAttribute('aria-activedescendant') ?? '')
  return option?.checkVisibility() ? option : active
}

const shownBox = (control: HTMLElement | null): Box | null => {
  let box = control?.getBoundingClientRect()
  if (box && (box.width < 3 || box.height < 3))
    box = control?.parentElement?.getBoundingClientRect()
  if (!box?.width || !box.height) return null
  return box.bottom > 0 && box.top < window.innerHeight ? box : null
}

const isKeyboardFocus = (): boolean =>
  byKeyboard && Boolean(document.activeElement?.matches(':focus-visible'))

const boxNow = (piece: Piece, home: Box): Box => {
  if (!piece.spot) return home
  const { top, bottom, left, right } = piece.spot.box
  if (piece.spot.across) return { ...home, left, right }
  const height = home.bottom - home.top
  return sitsAtBottom(home)
    ? { ...home, top, bottom: top + height }
    : { ...home, top: bottom - height, bottom }
}

const cancelReturn = (piece: Piece): void => {
  clearTimeout(piece.timer)
  piece.timer = undefined
}

const move = (piece: Piece, spot: ClearSpot | null, atOnce: boolean): void => {
  cancelReturn(piece)
  piece.spot = spot
  const { style } = piece.element
  if (atOnce) style.transition = 'none'
  style.translate = spot?.translate ?? ''
  if (!atOnce) return
  void piece.element.offsetHeight
  style.transition = ''
}

const holdWhileEmpty = (piece: Piece): void => {
  if (piece.spot && piece.height) {
    const translate = piece.spot.translate.replace('100%', `${piece.height}px`)
    move(piece, { ...piece.spot, translate }, true)
  }
  piece.height = 0
}

const isUnder = (piece: Piece, home: Box, target: Box | null): target is Box =>
  Boolean(target && !piece.element.closest('[inert]') && isOver(home, target))

const goHome = (piece: Piece, home: Box, target: Box | null, atOnce: boolean): void => {
  if (!piece.spot) return
  if (atOnce || (target && isOver(boxNow(piece, home), target))) return move(piece, null, atOnce)
  piece.timer ??= setTimeout(() => {
    piece.timer = undefined
    const back = homeBox(piece.element)
    const isHovered = !byKeyboard && piece.element.matches(':hover')
    if (!isHovered && !isUnder(piece, back, shownBox(focusedControl()))) move(piece, null, false)
  }, RETURN_MS)
}

const makeRoom = (home: Box, control: HTMLElement): void => {
  const down = sitsAtBottom(home)
  const room = down ? home.top : window.innerHeight - home.bottom
  if (revealed || control.offsetHeight > room) return
  revealed = true
  control.scrollIntoView({
    block: down ? 'start' : 'end',
    inline: 'nearest',
    behavior: 'instant'
  })
}

const settle = (piece: Piece, control: HTMLElement | null): void => {
  const { element } = piece
  const height = element.offsetHeight
  if (!height) return holdWhileEmpty(piece)
  const isNew = !piece.height
  piece.height = height
  if (control && element.contains(control)) return cancelReturn(piece)
  const home = homeBox(element)
  const target = shownBox(control)
  if (!isUnder(piece, home, target)) return goHome(piece, home, target, isNew)
  cancelReturn(piece)
  if (!piece.spot && !isKeyboardFocus()) return
  const others = [...pieces.values()]
    .filter((other) => other !== piece && other.height)
    .map((other) => boxNow(other, homeBox(other.element)))
  const spot = clearSpot(home, target, others)
  if (spot?.translate !== piece.spot?.translate) move(piece, spot, isNew)
  if (!spot && control) makeRoom(home, control)
}

const settleAll = (): void => {
  frame = 0
  const control = focusedControl()
  pieces.forEach((piece) => settle(piece, control))
}

const schedule = (): void => {
  frame ||= requestAnimationFrame(settleAll)
}

const onFocus = (): void => {
  revealed = false
  schedule()
}

const onKeydown = (event: KeyboardEvent): void => {
  if (MODIFIERS.has(event.key)) return
  byKeyboard = true
  schedule()
}

const onPointer = (): void => {
  byKeyboard = false
}

const start = (): void => {
  document.addEventListener('focusin', onFocus)
  document.addEventListener('focusout', schedule)
  document.addEventListener('keydown', onKeydown, true)
  document.addEventListener('scroll', schedule, { capture: true, passive: true })
  window.addEventListener('resize', schedule)
  POINTER_EVENTS.forEach((type) =>
    document.addEventListener(type, onPointer, { capture: true, passive: true })
  )
  observer = new ResizeObserver(settleAll)
}

const stop = (): void => {
  document.removeEventListener('focusin', onFocus)
  document.removeEventListener('focusout', schedule)
  document.removeEventListener('keydown', onKeydown, true)
  document.removeEventListener('scroll', schedule, true)
  window.removeEventListener('resize', schedule)
  POINTER_EVENTS.forEach((type) => document.removeEventListener(type, onPointer, true))
  observer?.disconnect()
  cancelAnimationFrame(frame)
  frame = 0
  byKeyboard = true
}

export const yieldToFocus = (element: HTMLElement): (() => void) => {
  if (typeof ResizeObserver === 'undefined') return () => {}
  if (!pieces.size) start()
  pieces.set(element, { element, spot: null, height: 0, timer: undefined })
  observer?.observe(element)
  return () => {
    clearTimeout(pieces.get(element)?.timer)
    observer?.unobserve(element)
    if (pieces.delete(element) && !pieces.size) stop()
  }
}
