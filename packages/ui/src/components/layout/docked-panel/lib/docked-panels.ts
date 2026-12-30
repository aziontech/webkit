import { ref, shallowRef } from 'vue'

import type { DockedPanelEntry, DockedPanelsContext, DockedPanelSide } from '../injection-key'

export const DEFAULT_SIZES: Readonly<Record<DockedPanelSide, number>> = { end: 400, bottom: 360 }

const MIN_WIDTH = 360
const MAX_WIDTH = 760
const MIN_HEIGHT = 240
const PAGE_MIN_WIDTH = 560
const PAGE_MIN_HEIGHT = 200

export function createDockedPanels(): DockedPanelsContext {
  return {
    width: ref(0),
    height: ref(0),
    compact: ref(false),
    contentId: ref(''),
    entries: shallowRef([])
  }
}

export const minSize = (side: DockedPanelSide): number => (side === 'end' ? MIN_WIDTH : MIN_HEIGHT)

export function maxSize(
  side: DockedPanelSide,
  layout: Pick<DockedPanelsContext, 'width' | 'height'>
): number {
  return side === 'end'
    ? Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, layout.width.value - PAGE_MIN_WIDTH))
    : Math.max(MIN_HEIGHT, layout.height.value - PAGE_MIN_HEIGHT)
}

const endWidth = (context: DockedPanelsContext, pinned: boolean): number =>
  context.entries.value
    .filter((entry) => entry.open() && entry.side() === 'end' && entry.pinned() === pinned)
    .reduce((widest, entry) => Math.max(widest, entry.size()), 0)

export const pinnedEndWidth = (context: DockedPanelsContext): number => endWidth(context, true)

export const floatingEndWidth = (context: DockedPanelsContext): number => endWidth(context, false)

export const coveringEntry = (context: DockedPanelsContext): DockedPanelEntry | undefined =>
  context.entries.value.find((entry) => entry.open() && entry.fullScreen())

export function closeOthersAt(context: DockedPanelsContext, self: DockedPanelEntry): void {
  for (const entry of context.entries.value)
    if (entry !== self && entry.open() && entry.side() === self.side()) entry.close()
}
