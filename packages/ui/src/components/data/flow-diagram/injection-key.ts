import type { ComputedRef, InjectionKey } from 'vue'

import type {
  FlowDiagramAlign,
  FlowDiagramGroupData,
  FlowDiagramNodeData,
  FlowDiagramNodePosition
} from './types'

export interface FlowDiagramContext {
  /** Base data-testid of the diagram. */
  testId: ComputedRef<string>
  /** Vertical alignment of the steps. */
  align: ComputedRef<FlowDiagramAlign>
}

export const FlowDiagramInjectionKey: InjectionKey<FlowDiagramContext> = Symbol('FlowDiagram')

/** Renders the consumer's actions slot for a node. */
export type FlowDiagramRenderNodeActions = (node: FlowDiagramNodeData) => unknown

/** Renders the consumer's group-actions slot for a group. */
export type FlowDiagramRenderGroupActions = (group: FlowDiagramGroupData) => unknown

export interface FlowDiagramMapContext {
  /** Base data-testid of the diagram. */
  testId: ComputedRef<string>
  /** Renders the actions slot for a node; null when the page passes no actions slot. */
  renderActions: () => FlowDiagramRenderNodeActions | null
  /** Renders the group-actions slot for a group; null when the page passes none. */
  renderGroupActions: () => FlowDiagramRenderGroupActions | null
  /** Whether groups can be opened and closed. */
  showControls: ComputedRef<boolean>
  /** Id of the selected node. */
  selectedKey: ComputedRef<string | null>
  /** Whether something else is in focus and this entry is not part of it. */
  isFaded: (id: string) => boolean
  /** Whether the details of a node are open. */
  isOpen: (id: string) => boolean
  /** What this entry connects to, as one sentence; empty when it connects to nothing. */
  targetsOf: (id: string) => string
  /** Selects a node, or clears it when it is selected. */
  select: (node: FlowDiagramNodeData) => void
  /** Previews the path through an entry; null ends the preview. */
  preview: (id: string | null) => void
  /** Opens or closes a group, or the details of a node. */
  toggle: (id: string) => void
  /** Whether nodes can be moved now: the diagram allows it and draws the graph. */
  movable: ComputedRef<boolean>
  /** Zoom factor of the graph, to turn pointer distance into layout distance. */
  zoom: ComputedRef<number>
  /** Where a node was moved to; null when it sits in its layout place. */
  offsetOf: (id: string) => FlowDiagramNodePosition | null
  /** Moves a node while it is dragged, or keeps its place when commit is true; null cancels the drag. */
  place: (id: string, position: FlowDiagramNodePosition | null, commit: boolean) => void
}

export const FlowDiagramMapInjectionKey: InjectionKey<FlowDiagramMapContext> =
  Symbol('FlowDiagramMap')
