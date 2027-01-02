<script setup lang="ts">
  import { computed, provide, reactive, ref, useAttrs } from 'vue'

  import { useScrollClearance } from '../../../../composables/use-scroll-clearance'
  import { type TableDensity, TableRowGroupInjectionKey } from '../injection-key'

  defineOptions({
    name: 'TableHeader',
    inheritAttrs: false
  })

  export interface TableHeaderProps {
    /** Sticks the header to the top of the scroll container. */
    frozen?: boolean
    /** `compact` shrinks the header cells' height and padding for a denser header. */
    density?: TableDensity
  }

  const props = withDefaults(defineProps<TableHeaderProps>(), {
    frozen: false,
    density: undefined
  })

  defineSlots<{
    default(): unknown
  }>()

  provide(
    TableRowGroupInjectionKey,
    reactive({
      hoverable: false,
      compact: computed(() => props.density === 'compact')
    })
  )

  const attrs = useAttrs()
  const rootEl = ref<HTMLElement | null>(null)
  useScrollClearance(computed(() => (props.frozen ? rootEl.value : null)))

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'table-header'
  )
</script>

<template>
  <thead
    ref="rootEl"
    data-slot="table-header"
    v-bind="$attrs"
    :data-testid="testId"
    :data-frozen="frozen || null"
    class="flex w-full flex-col bg-(--bg-surface) data-[frozen]:sticky data-[frozen]:top-0 data-[frozen]:z-20"
  >
    <slot />
  </thead>
</template>
