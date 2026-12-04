import { computed, type ComputedRef, onMounted, onScopeDispose, type Ref, ref, watch } from 'vue'

import {
  type HeadingNavigationItem,
  type HeadingOutlineItem,
  provideHeadingNavigation,
  provideHeadingOutline,
  type RegisterHeading
} from '../../../../composables/use-heading-navigation'
import { useItemRegistry } from '../../../../composables/use-item-registry'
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
    headings.attach(id, el() as globalThis.HTMLElement | null)
    return () => headings.unregister(id)
  }

  provideHeadingOutline(registerHeading)

  return computed<DocTableOfContentsItem[]>(() =>
    headings.items.value
      .map((heading) => heading.data?.() ?? null)
      .filter((item): item is HeadingOutlineItem => item !== null)
  )
}

/** Space a jump leaves between the header and the heading. */
const JUMP_GAP = 16

/** A heading counts as current once its top is this far under the header or higher, below the jump gap so a jump lands on it. */
const ACTIVE_LINE = JUMP_GAP + 8

export function useDocLayoutOutline(
  headerEl: Ref<globalThis.HTMLElement | null>
): UseDocLayoutOutlineReturn {
  const headingId = ref('')
  const outline = collectOutline()
  const headerOffset = () => headerEl.value?.getBoundingClientRect().height ?? 0
  let frame = 0

  const readHeading = () => {
    frame = 0
    const line = headerOffset() + ACTIVE_LINE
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
    const el = globalThis.document?.getElementById(item.id)
    if (!el) return
    event.preventDefault()
    const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const top = el.getBoundingClientRect().top + globalThis.scrollY - headerOffset() - JUMP_GAP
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
