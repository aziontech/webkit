import type { ComputedRef, InjectionKey } from 'vue'

import type { ArchitectureMapGroup, ArchitectureMapNode } from './types'

/** Renders the consumer's actions slot for a node or a group. */
export type ArchitectureMapRenderActions = (
  item: ArchitectureMapNode | ArchitectureMapGroup
) => unknown

export interface ArchitectureMapContext {
  /** Base data-testid of the map. */
  testId: ComputedRef<string>
  /** Renders the actions slot for an entry; null when the page passes no actions slot. */
  renderActions: () => ArchitectureMapRenderActions | null
  /** Whether groups can be opened and closed. */
  showControls: ComputedRef<boolean>
  /** Id of the selected node. */
  selectedKey: ComputedRef<string | null>
  /** Whether something else on the map is in focus and this entry is not part of it. */
  isFaded: (id: string) => boolean
  /** What this entry connects to, as one sentence; empty when it connects to nothing. */
  targetsOf: (id: string) => string
  /** Selects a node, or clears it when it is selected. */
  select: (node: ArchitectureMapNode) => void
  /** Previews the path through an entry; null ends the preview. */
  preview: (id: string | null) => void
  /** Opens or closes a group. */
  toggle: (group: ArchitectureMapGroup) => void
}

export const ArchitectureMapInjectionKey: InjectionKey<ArchitectureMapContext> =
  Symbol('ArchitectureMap')
