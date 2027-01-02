import type { Ref } from 'vue'

import { useElementListener } from '../../../../composables/use-element-listener'
import type { HoverCardContext } from '../injection-key'
import { focusKeepsOpen, pointerKeepsOpen } from '../lib/keeps-open'

export function useHoverCardLeave(
  el: Readonly<Ref<globalThis.HTMLElement | null>>,
  ctx: HoverCardContext
): void {
  useElementListener(el, 'pointerleave', (event) => {
    if (event.pointerType === 'touch') return
    ctx.pointerEl.value = null
    if (!focusKeepsOpen(ctx)) ctx.scheduleClose()
  })

  useElementListener(el, 'focusout', (event) => {
    const next = event.relatedTarget as globalThis.Node | null
    if (next && (ctx.panelEl.value?.contains(next) || ctx.triggerEl.value?.contains(next))) return
    if (!pointerKeepsOpen(ctx)) ctx.scheduleClose()
  })
}
