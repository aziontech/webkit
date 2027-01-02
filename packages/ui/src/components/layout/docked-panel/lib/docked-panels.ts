import { ref, shallowRef } from 'vue'

import type {
  DockedPanelEntry,
  DockedPanelsContext,
  DockedPanelSide,
  DockedPanelSizes
} from '../injection-key'

export const DEFAULT_SIZES: Readonly<Record<DockedPanelSide, number>> = { end: 400, bottom: 360 }

const MIN_WIDTH = 360
const MAX_WIDTH = 760
const MIN_HEIGHT = 240
const PAGE_MIN_WIDTH = 560
const PAGE_MIN_HEIGHT = 200

type LayoutSize = Pick<DockedPanelsContext, 'width' | 'height'>

export function createDockedPanels(): DockedPanelsContext {
  return {
    width: ref(0),
    height: ref(0),
    compact: ref(false),
    contentId: ref(''),
    entries: shallowRef([])
  }
}

export const sideOf = (value: unknown): DockedPanelSide => (value === 'bottom' ? 'bottom' : 'end')

export function lengthAt(
  sizes: DockedPanelSizes | null | undefined,
  side: DockedPanelSide
): number | undefined {
  const length: unknown = sizes?.[side]
  return typeof length === 'number' && Number.isFinite(length) ? length : undefined
}

export function minSize(
  side: DockedPanelSide,
  layout: LayoutSize,
  minSizes: DockedPanelSizes
): number {
  const asked = lengthAt(minSizes, side) ?? 0
  return side === 'end'
    ? Math.max(MIN_WIDTH, Math.min(asked, layout.width.value))
    : Math.max(MIN_HEIGHT, Math.min(asked, layout.height.value))
}

export function maxSize(
  side: DockedPanelSide,
  layout: LayoutSize,
  minSizes: DockedPanelSizes
): number {
  const room =
    side === 'end'
      ? Math.min(MAX_WIDTH, layout.width.value - PAGE_MIN_WIDTH)
      : layout.height.value - PAGE_MIN_HEIGHT
  return Math.max(minSize(side, layout, minSizes), room)
}

const endWidth = (context: DockedPanelsContext, pinned: boolean): number =>
  context.entries.value
    .filter((entry) => entry.docks() && entry.side() === 'end' && entry.pinned() === pinned)
    .reduce((widest, entry) => Math.max(widest, entry.size()), 0)

export const pinnedEndWidth = (context: DockedPanelsContext): number => endWidth(context, true)

export const floatingEndWidth = (context: DockedPanelsContext): number => endWidth(context, false)

export const coveringEntry = (context: DockedPanelsContext): DockedPanelEntry | undefined =>
  context.entries.value.find((entry) => entry.docks() && entry.fullScreen())

export function makeRoomFor(context: DockedPanelsContext, self: DockedPanelEntry): void {
  for (const entry of context.entries.value) {
    if (entry === self || !entry.open()) continue
    entry.endFullScreen()
    if (entry.side() === self.side()) entry.close()
  }
}
