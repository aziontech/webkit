import type { InjectionKey, Ref, ShallowRef } from 'vue'

/** Edge of the layout a docked panel sits at. */
export type DockedPanelSide = 'end' | 'bottom'

/** Length of the panel in pixels at each side: its width at the end, its height at the bottom. */
export type DockedPanelSizes = Partial<Record<DockedPanelSide, number>>

/** Where the reader keeps a panel: the models of its place, in one object to store. */
export interface DockedPanelDock {
  pinned?: boolean
  side?: DockedPanelSide
  sizes?: DockedPanelSizes
}

/** What a panel publishes to the layout and to the other panels. */
export interface DockedPanelEntry {
  readonly side: () => DockedPanelSide
  /** Whether its model says open, also while a narrow layout hides it. */
  readonly open: () => boolean
  /** Whether it shows docked in the layout now. */
  readonly docks: () => boolean
  readonly pinned: () => boolean
  readonly fullScreen: () => boolean
  /** Rendered length in pixels: the width at the end, the height at the bottom. */
  readonly size: () => number
  readonly close: () => void
  readonly endFullScreen: () => void
}

/** What the layout and its docked panels share. */
export interface DockedPanelsContext {
  /** Width of the layout in pixels; 0 until it has measured itself. */
  width: Ref<number>
  /** Height of the layout in pixels; 0 until it has measured itself. */
  height: Ref<number>
  /** Whether the layout is too narrow for a docked panel. */
  compact: Ref<boolean>
  /** Id of the region that scrolls the page. */
  contentId: Ref<string>
  /** The mounted panels, in the order they were added. */
  entries: ShallowRef<readonly DockedPanelEntry[]>
}

export const DockedPanelsInjectionKey: InjectionKey<DockedPanelsContext> = Symbol('DockedPanels')

export const DockedPanelsHostInjectionKey: InjectionKey<DockedPanelsContext | null> =
  Symbol('DockedPanelsHost')
