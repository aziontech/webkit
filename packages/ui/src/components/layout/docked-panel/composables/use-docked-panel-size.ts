import { computed, type ComputedRef, provide, type Ref, ref, watch } from 'vue'

import { ResizableInjectionKey, type ResizablePaneApi } from '../../resizable/injection-key'
import type { DockedPanelsContext, DockedPanelSide, DockedPanelSizes } from '../injection-key'
import { DEFAULT_SIZES, lengthAt, maxSize, minSize } from '../lib/docked-panels'

export interface UseDockedPanelSizeOptions {
  docked: DockedPanelsContext
  side: Readonly<Ref<DockedPanelSide>>
  sizes: Ref<DockedPanelSizes>
  minSizes: () => DockedPanelSizes
  /** The column the separator resizes. */
  columnEl: Readonly<Ref<HTMLElement | null>>
  columnId: string
  testId: Readonly<Ref<string>>
}

export function useDockedPanelSize(options: UseDockedPanelSizeOptions): ComputedRef<number> {
  const min = () => minSize(options.side.value, options.docked, options.minSizes())
  const max = () => maxSize(options.side.value, options.docked, options.minSizes())
  const clamp = (value: number) => Math.round(Math.min(max(), Math.max(min(), value)))
  const size = computed(() =>
    clamp(lengthAt(options.sizes.value, options.side.value) ?? DEFAULT_SIZES[options.side.value])
  )

  const pane: ResizablePaneApi = {
    id: () => options.columnId,
    basis: () => size.value,
    flexible: () => false,
    min,
    max,
    collapsible: () => false,
    collapsed: () => false,
    setBasis: (next) => {
      options.sizes.value = { ...options.sizes.value, [options.side.value]: clamp(next) }
    },
    measure: () => size.value
  }

  const revision = ref(0)
  watch(options.columnEl, () => (revision.value += 1))

  provide(ResizableInjectionKey, {
    testId: options.testId.value,
    orientation: computed(() => (options.side.value === 'end' ? 'horizontal' : 'vertical')),
    revision,
    register: () => {},
    unregister: () => {},
    paneFor: (el) => (el && el === options.columnEl.value ? pane : null)
  })

  return size
}
