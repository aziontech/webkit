import ResizableRoot from './resizable.vue'
import ResizableHandle from './resizable-handle/resizable-handle.vue'
import ResizablePane from './resizable-pane/resizable-pane.vue'

const Resizable = Object.assign(ResizableRoot, {
  Pane: ResizablePane,
  Handle: ResizableHandle
})

export default Resizable
export { ResizableHandle, ResizablePane }
export { useResizableContext } from './composables/use-resizable-context'
export type { ResizableContext, ResizablePaneApi } from './injection-key'
export type { ResizableOrientation, ResizableProps } from './resizable.vue'
export type { ResizableHandleProps } from './resizable-handle/resizable-handle.vue'
export type { ResizablePaneProps } from './resizable-pane/resizable-pane.vue'
