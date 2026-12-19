import { useEventListener } from '@vueuse/core'
import { type MaybeRefOrGetter, nextTick, toValue } from 'vue'

import { tabbableIn } from '../../../../utils/tabbable'

export interface UseMediaScrollFocusOrderOptions {
  /** The band's root; the composable listens for `Tab` on it. */
  rootEl: MaybeRefOrGetter<globalThis.HTMLElement | null>
  /** The claim list; each row carries `data-claim` with its index. */
  listEl: MaybeRefOrGetter<globalThis.HTMLElement | null>
  /** The media frame; each claim's medium carries `data-claim` with its index. */
  mediaEl: MaybeRefOrGetter<globalThis.HTMLElement | null>
  /** Whether the band is pinned, so the media frame sits beside the list. */
  enabled: MaybeRefOrGetter<boolean>
  /** Opens the claim at this index. */
  open: (index: number) => void
}

export interface UseMediaScrollFocusOrderReturn {
  /** Moves `Tab` through each claim's title, actions and medium, in that order. */
  onKeydown: (event: KeyboardEvent) => void
}

type FocusPlace = { index: number; stops: globalThis.HTMLElement[]; at: number }

export function useMediaScrollFocusOrder(
  options: UseMediaScrollFocusOrderOptions
): UseMediaScrollFocusOrderReturn {
  const partOf = (root: globalThis.HTMLElement | null, index: number) =>
    root?.querySelector<globalThis.HTMLElement>(`:scope > [data-claim="${index}"]`) ?? null

  const stopsOf = (index: number): globalThis.HTMLElement[] =>
    [partOf(toValue(options.listEl), index), partOf(toValue(options.mediaEl), index)].flatMap(
      (part) => (part ? tabbableIn(part) : [])
    )

  const inBand = (claim: globalThis.HTMLElement): boolean =>
    [toValue(options.listEl), toValue(options.mediaEl)].some((root) => root?.contains(claim))

  const plainTab = (event: KeyboardEvent): boolean =>
    event.key === 'Tab' && !event.altKey && !event.ctrlKey && !event.metaKey

  function placeOf(event: KeyboardEvent): FocusPlace | null {
    if (!plainTab(event) || !toValue(options.enabled)) return null
    const element = event.target
    if (!(element instanceof globalThis.HTMLElement)) return null
    const claim = element.closest<globalThis.HTMLElement>('[data-claim]')
    if (!claim || !inBand(claim)) return null
    const index = Number(claim.getAttribute('data-claim'))
    const stops = stopsOf(index)
    const at = stops.indexOf(element)
    return at === -1 ? null : { index, stops, at }
  }

  async function focusEndOf(index: number): Promise<void> {
    options.open(index)
    await nextTick()
    stopsOf(index).at(-1)?.focus()
  }

  function onKeydown(event: KeyboardEvent): void {
    const place = placeOf(event)
    if (!place) return
    const { index, stops, at } = place
    const next = event.shiftKey ? stops[at - 1] : (stops[at + 1] ?? stopsOf(index + 1)[0])
    if (next) {
      event.preventDefault()
      next.focus()
      return
    }
    if (!event.shiftKey || index === 0) return
    event.preventDefault()
    void focusEndOf(index - 1)
  }

  useEventListener(() => toValue(options.rootEl), 'keydown', onKeydown)

  return { onKeydown }
}
