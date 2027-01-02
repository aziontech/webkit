import { onScopeDispose, readonly, type Ref, ref } from 'vue'

import { useElementListener } from '../../../../composables/use-element-listener'
import { lastPrompt } from '../lib/conversation-dom'
import {
  checkPrompt,
  type ConversationScroll,
  findAnchor,
  markIntent,
  onContentResize,
  onScroll,
  scrollToBottom,
  settle
} from '../lib/conversation-scroll'

type ElementRef = Readonly<Ref<HTMLElement | null>>

export interface UseConversationPinReturn {
  atEnd: Readonly<Ref<boolean>>
  scrollToBottom: (smooth?: boolean) => void
  onContentResize: () => void
  watchPrompts: (canStart: () => boolean) => void
  checkPrompts: (canStart: boolean) => void
  findAnchor: () => void
}

export function useConversationPin(
  viewportEl: ElementRef,
  contentEl: ElementRef,
  olderEl: ElementRef,
  pinned: Ref<boolean>
): UseConversationPinReturn {
  const s: ConversationScroll = {
    viewportEl,
    contentEl,
    olderEl,
    pinned,
    atEnd: ref<boolean>(true),
    intent: false,
    smoothing: false,
    anchor: null,
    anchorTop: 0,
    line: null,
    lineTop: 0,
    width: 0,
    turn: null,
    runway: 0,
    prompt: null
  }
  let mutations: MutationObserver | undefined

  function watchPrompts(canStart: () => boolean): void {
    s.prompt = lastPrompt(contentEl.value)
    if (typeof MutationObserver === 'undefined' || !contentEl.value) return
    mutations = new MutationObserver(() => checkPrompt(s, canStart()))
    mutations.observe(contentEl.value, { childList: true })
  }

  const intent = () => markIntent(s)
  useElementListener(viewportEl, 'keydown', intent)
  useElementListener(viewportEl, 'pointerdown', intent)
  useElementListener(viewportEl, 'wheel', intent, { passive: true })
  useElementListener(viewportEl, 'touchmove', intent, { passive: true })
  useElementListener(viewportEl, 'scroll', () => onScroll(s), { passive: true })
  useElementListener(viewportEl, 'scrollend', () => s.smoothing && settle(s), { passive: true })
  onScopeDispose(() => {
    clearTimeout(s.intentTimer)
    clearTimeout(s.smoothTimer)
    mutations?.disconnect()
  })
  return {
    atEnd: readonly(s.atEnd),
    scrollToBottom: (smooth = false) => scrollToBottom(s, smooth),
    onContentResize: () => onContentResize(s),
    watchPrompts,
    checkPrompts: (canStart) => checkPrompt(s, canStart),
    findAnchor: () => findAnchor(s)
  }
}
