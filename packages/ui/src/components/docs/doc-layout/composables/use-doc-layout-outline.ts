import { computed, type ComputedRef, onMounted, onScopeDispose, type Ref, ref, watch } from 'vue'

import {
  type HeadingNavigationItem,
  type HeadingOutlineItem,
  provideHeadingNavigation,
  provideHeadingOutline,
  type RegisterHeading
} from '../../../../composables/use-heading-navigation'
import { useItemRegistry } from '../../../../composables/use-item-registry'
import { opensNewTab } from '../../../../utils/opens-new-tab'
import type { DocTableOfContentsItem } from '../../doc-table-of-contents/doc-table-of-contents.vue'

export interface UseDocLayoutOutlineReturn {
  outline: ComputedRef<DocTableOfContentsItem[]>
  activeHeading: ComputedRef<string>
  jumpTo: (event: globalThis.MouseEvent, item: HeadingNavigationItem) => void
}

function collectOutline(): ComputedRef<DocTableOfContentsItem[]> {
  const headings = useItemRegistry<() => HeadingOutlineItem | null>()

  const registerHeading: RegisterHeading = (el, item) => {
    const id = Symbol('DocLayoutHeading')
    headings.register(id, item)
    const node = el()
    headings.attach(id, node instanceof globalThis.HTMLElement ? node : null)
    return () => headings.unregister(id)
  }

  provideHeadingOutline(registerHeading)

  return computed<DocTableOfContentsItem[]>(() =>
    headings.items.value
      .map((heading) => heading.data?.() ?? null)
      .filter((item): item is HeadingOutlineItem => item !== null)
  )
}

const GAP_BELOW_HEADER_AFTER_JUMP = 16

const CURRENT_HEADING_LINE_BELOW_HEADER = GAP_BELOW_HEADER_AFTER_JUMP + 8

export function useDocLayoutOutline(
  headerEl: Ref<globalThis.HTMLElement | null>
): UseDocLayoutOutlineReturn {
  const headingId = ref('')
  const outline = collectOutline()
  const headerOffset = () => headerEl.value?.getBoundingClientRect().height ?? 0
  let frame = 0

  const readHeading = () => {
    frame = 0
    const line = headerOffset() + CURRENT_HEADING_LINE_BELOW_HEADER
    let current = ''
    for (const item of outline.value) {
      const el = globalThis.document?.getElementById(item.id)
      if (!el) continue
      if (el.getBoundingClientRect().top <= line) current = item.id
      else break
    }
    headingId.value = current
  }

  const onScroll = () => {
    if (!frame) frame = globalThis.requestAnimationFrame(readHeading)
  }

  watch(outline, () => {
    headingId.value = ''
    onScroll()
  })

  onMounted(() => {
    readHeading()
    globalThis.addEventListener('scroll', onScroll, { passive: true })
  })

  onScopeDispose(() => {
    globalThis.removeEventListener?.('scroll', onScroll)
    if (frame) globalThis.cancelAnimationFrame(frame)
  })

  const jumpTo = (event: globalThis.MouseEvent, item: HeadingNavigationItem) => {
    if (opensNewTab(event)) return
    const el = globalThis.document?.getElementById(item.id)
    if (!el) return
    event.preventDefault()
    const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const top =
      el.getBoundingClientRect().top +
      globalThis.scrollY -
      headerOffset() -
      GAP_BELOW_HEADER_AFTER_JUMP
    globalThis.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
    globalThis.history?.replaceState(globalThis.history.state, '', `#${item.id}`)
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
    el.focus({ preventScroll: true })
    headingId.value = item.id
  }

  provideHeadingNavigation(jumpTo)

  return {
    outline,
    activeHeading: computed(() => headingId.value || outline.value[0]?.id || ''),
    jumpTo
  }
}
