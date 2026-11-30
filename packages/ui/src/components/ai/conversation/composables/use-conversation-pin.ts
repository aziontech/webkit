import { onScopeDispose, readonly, type Ref, ref } from 'vue'

import { useElementListener } from '../../../../composables/use-element-listener'
import { pickAnchor, reducedMotion, turnTop } from '../lib/conversation-dom'

type ElementRef = Readonly<Ref<HTMLElement | null>>

export interface UseConversationPinReturn {
  atEnd: Readonly<Ref<boolean>>
  scrollToBottom: (smooth?: boolean) => void
  followEnd: () => void
  startTurn: (prompt: HTMLElement) => void
  fitRunway: () => void
  inTurn: () => boolean
  measureEnd: () => void
  gliding: () => boolean
  findAnchor: () => void
  holdAnchor: () => void
}

const END_SLACK = 32

export function useConversationPin(
  viewportEl: ElementRef,
  contentEl: ElementRef,
  olderEl: ElementRef,
  pinned: Ref<boolean>
): UseConversationPinReturn {
  const atEnd = ref<boolean>(true)
  let intent = false
  let intentTimer: ReturnType<typeof setTimeout> | undefined
  let smoothing = false
  let smoothTimer: ReturnType<typeof setTimeout> | undefined
  let anchor: Element | null = null
  let anchorTop = 0
  let turn: HTMLElement | null = null
  let runway = 0

  function setRunway(next: number): void {
    runway = next
    contentEl.value?.style.setProperty('--conversation-runway', `${next}px`)
  }
  function endTurn(): void {
    turn = null
    if (runway) setRunway(0)
  }
  function measureEnd(): void {
    const el = viewportEl.value
    if (turn && smoothing) return
    atEnd.value = !el || el.scrollHeight - el.scrollTop - el.clientHeight <= END_SLACK
  }
  function promptOffset(el: HTMLElement, prompt: HTMLElement): number {
    return prompt.getBoundingClientRect().top - el.getBoundingClientRect().top - turnTop(el, prompt)
  }
  function aim(): void {
    const el = viewportEl.value
    if (!el || !turn?.isConnected) return
    const delta = promptOffset(el, turn)
    if (Math.abs(delta) >= 1) el.scrollTop += delta
  }
  function settle(): void {
    smoothing = false
    aim()
    measureEnd()
    findAnchor()
  }
  function glide(el: HTMLElement, top: number, smooth: boolean): void {
    const animate = smooth && !reducedMotion()
    smoothing = animate
    if (smoothTimer) clearTimeout(smoothTimer)
    if (animate) smoothTimer = setTimeout(settle, 1000)
    el.scrollTo({ top, behavior: animate ? 'smooth' : 'auto' })
  }
  function followEnd(): void {
    const el = viewportEl.value
    if (el) el.scrollTop = el.scrollHeight
    atEnd.value = true
  }
  function scrollToBottom(smooth = false): void {
    const el = viewportEl.value
    if (!el) return
    endTurn()
    pinned.value = true
    glide(el, el.scrollHeight, smooth)
  }
  function fitRunway(): void {
    const el = viewportEl.value
    const content = contentEl.value
    if (!turn || !el || !content) return
    if (!turn.isConnected) {
      endTurn()
      return
    }
    const bottom = content.lastElementChild?.getBoundingClientRect().bottom ?? 0
    const padding = Number.parseFloat(getComputedStyle(content).paddingBottom) - runway
    const below = bottom - turn.getBoundingClientRect().top + padding
    const next = Math.max(0, Math.ceil(el.clientHeight - turnTop(el, turn) - below))
    if (next !== runway) setRunway(next)
  }
  function startTurn(prompt: HTMLElement): void {
    const el = viewportEl.value
    if (!el) return
    turn = prompt
    pinned.value = false
    fitRunway()
    glide(el, Math.max(0, el.scrollTop + promptOffset(el, prompt)), true)
    atEnd.value = true
  }
  function markIntent(): void {
    intent = true
    smoothing = false
    if (intentTimer) clearTimeout(intentTimer)
    intentTimer = setTimeout(() => (intent = false), 400)
  }
  function findAnchor(): void {
    const el = viewportEl.value
    if (el && turn?.isConnected && Math.abs(promptOffset(el, turn)) < 1) {
      anchor = turn
      anchorTop = turn.getBoundingClientRect().top - el.getBoundingClientRect().top
      return
    }
    const found = pickAnchor(el, contentEl.value, olderEl.value)
    anchor = found ? found[0] : null
    if (found) anchorTop = found[1]
  }
  function holdAnchor(): void {
    const el = viewportEl.value
    if (el && anchor?.isConnected) {
      const delta = anchor.getBoundingClientRect().top - el.getBoundingClientRect().top - anchorTop
      if (Math.abs(delta) >= 1) el.scrollTop += delta
    }
    findAnchor()
  }
  function onScroll(): void {
    measureEnd()
    if (turn) {
      if (intent && atEnd.value && runway === 0) {
        turn = null
        pinned.value = true
      }
    } else if (intent || atEnd.value) pinned.value = atEnd.value
    else if (pinned.value && !smoothing) scrollToBottom()
    findAnchor()
  }
  useElementListener(viewportEl, 'keydown', markIntent)
  useElementListener(viewportEl, 'pointerdown', markIntent)
  useElementListener(viewportEl, 'wheel', markIntent, { passive: true })
  useElementListener(viewportEl, 'touchmove', markIntent, { passive: true })
  useElementListener(viewportEl, 'scroll', onScroll, { passive: true })
  useElementListener(viewportEl, 'scrollend', () => smoothing && settle(), { passive: true })
  onScopeDispose(() => {
    clearTimeout(intentTimer)
    clearTimeout(smoothTimer)
  })
  return {
    atEnd: readonly(atEnd),
    scrollToBottom,
    followEnd,
    startTurn,
    fitRunway,
    inTurn: () => turn !== null,
    measureEnd,
    gliding: () => smoothing,
    findAnchor,
    holdAnchor
  }
}
