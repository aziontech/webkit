import type { Ref } from 'vue'

import {
  answered,
  lastPrompt,
  lineAt,
  pickAnchor,
  reducedMotion,
  turnTop
} from './conversation-dom'

export interface ConversationScroll {
  viewportEl: Readonly<Ref<HTMLElement | null>>
  contentEl: Readonly<Ref<HTMLElement | null>>
  olderEl: Readonly<Ref<HTMLElement | null>>
  pinned: Ref<boolean>
  atEnd: Ref<boolean>
  intent: boolean
  intentTimer?: ReturnType<typeof setTimeout>
  smoothing: boolean
  smoothTimer?: ReturnType<typeof setTimeout>
  anchor: Element | null
  anchorTop: number
  /** The paragraph, row or block of the anchor at the top edge: a new width moves it inside the message. */
  line: Element | null
  lineTop: number
  /** The width the held line was measured at. */
  width: number
  turn: HTMLElement | null
  runway: number
  prompt: HTMLElement | null
}

const END_SLACK = 32

function setRunway(s: ConversationScroll, next: number): void {
  s.runway = next
  s.contentEl.value?.style.setProperty('--conversation-runway', `${next}px`)
}

function endTurn(s: ConversationScroll): void {
  s.turn = null
  if (s.runway) setRunway(s, 0)
}

function measureEnd(s: ConversationScroll): void {
  const el = s.viewportEl.value
  if (s.turn && s.smoothing) return
  s.atEnd.value = !el || el.scrollHeight - el.scrollTop - el.clientHeight <= END_SLACK
}

const promptOffset = (el: HTMLElement, prompt: HTMLElement): number =>
  prompt.getBoundingClientRect().top - el.getBoundingClientRect().top - turnTop(el, prompt)

export function findAnchor(s: ConversationScroll): void {
  const el = s.viewportEl.value
  s.width = el?.clientWidth ?? 0
  if (el && s.turn?.isConnected && Math.abs(promptOffset(el, s.turn)) < 1) {
    s.anchor = s.turn
    s.anchorTop = s.turn.getBoundingClientRect().top - el.getBoundingClientRect().top
    s.line = null
    return
  }
  const found = pickAnchor(el, s.contentEl.value, s.olderEl.value)
  s.anchor = found ? found[0] : null
  s.line = null
  if (!el || !found) return
  s.anchorTop = found[1]
  const top = el.getBoundingClientRect().top
  s.line = lineAt(found[0], top)
  s.lineTop = s.line.getBoundingClientRect().top - top
}

function holdAnchor(s: ConversationScroll): void {
  const el = s.viewportEl.value
  const [held, heldTop] = s.line?.isConnected ? [s.line, s.lineTop] : [s.anchor, s.anchorTop]
  if (el && held?.isConnected) {
    const delta = held.getBoundingClientRect().top - el.getBoundingClientRect().top - heldTop
    if (Math.abs(delta) >= 1) el.scrollTop += delta
  }
  findAnchor(s)
}

export function settle(s: ConversationScroll): void {
  s.smoothing = false
  const el = s.viewportEl.value
  if (el && s.turn?.isConnected) {
    const delta = promptOffset(el, s.turn)
    if (Math.abs(delta) >= 1) el.scrollTop += delta
  }
  measureEnd(s)
  if (!s.turn && s.atEnd.value) s.pinned.value = true
  findAnchor(s)
}

function glide(s: ConversationScroll, el: HTMLElement, top: number, smooth: boolean): void {
  const animate = smooth && !reducedMotion()
  s.smoothing = animate
  if (s.smoothTimer) clearTimeout(s.smoothTimer)
  if (animate) s.smoothTimer = setTimeout(() => settle(s), 1000)
  el.scrollTo({ top, behavior: animate ? 'smooth' : 'auto' })
}

export function scrollToBottom(s: ConversationScroll, smooth = false): void {
  const el = s.viewportEl.value
  if (!el) return
  endTurn(s)
  s.intent = false
  if (s.intentTimer) clearTimeout(s.intentTimer)
  s.pinned.value = true
  glide(s, el, el.scrollHeight, smooth)
}

function fitRunway(s: ConversationScroll): void {
  const el = s.viewportEl.value
  const content = s.contentEl.value
  if (!s.turn || !el || !content) return
  if (!s.turn.isConnected) return endTurn(s)
  const bottom = content.lastElementChild?.getBoundingClientRect().bottom ?? 0
  const padding = Number.parseFloat(getComputedStyle(content).paddingBottom) - s.runway
  const below = bottom - s.turn.getBoundingClientRect().top + padding
  const next = Math.max(0, Math.ceil(el.clientHeight - turnTop(el, s.turn) - below))
  if (next !== s.runway) setRunway(s, next)
}

function startTurn(s: ConversationScroll, prompt: HTMLElement): void {
  const el = s.viewportEl.value
  if (!el) return
  s.turn = prompt
  s.pinned.value = false
  fitRunway(s)
  glide(s, el, Math.max(0, el.scrollTop + promptOffset(el, prompt)), true)
  s.atEnd.value = true
}

export function checkPrompt(s: ConversationScroll, canStart: boolean): void {
  const content = s.contentEl.value
  const latest = lastPrompt(content)
  if (!content || !latest || latest === s.prompt) return
  s.prompt = latest
  if (canStart && !answered(content, latest)) startTurn(s, latest)
}

export function onContentResize(s: ConversationScroll): void {
  if (s.turn) fitRunway(s)
  const el = s.viewportEl.value
  if (s.pinned.value && el) {
    el.scrollTop = el.scrollHeight
    s.atEnd.value = true
  } else if (!s.smoothing) holdAnchor(s)
  measureEnd(s)
}

export function markIntent(s: ConversationScroll): void {
  s.intent = true
  s.smoothing = false
  if (s.intentTimer) clearTimeout(s.intentTimer)
  s.intentTimer = setTimeout(() => (s.intent = false), 400)
}

const clampedByWidth = (s: ConversationScroll): boolean =>
  !s.pinned.value && !s.turn && !s.smoothing && s.viewportEl.value?.clientWidth !== s.width

export function onScroll(s: ConversationScroll): void {
  if (clampedByWidth(s)) {
    holdAnchor(s)
    return measureEnd(s)
  }
  measureEnd(s)
  if (s.turn) {
    if (s.intent && s.atEnd.value && s.runway === 0) {
      s.turn = null
      s.pinned.value = true
    }
  } else if (s.intent || s.atEnd.value) s.pinned.value = s.atEnd.value
  else if (s.pinned.value && !s.smoothing) scrollToBottom(s)
  findAnchor(s)
}
