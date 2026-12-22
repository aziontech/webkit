<script setup lang="ts">
  import { inject } from 'vue'

  import { TableRowGroupInjectionKey } from '../injection-key'

  defineOptions({
    name: 'TableRow',
    inheritAttrs: false
  })

  export interface TableRowProps {
    /** Applies the selected row surface and aria-selected. */
    selected?: boolean
    /** Sticks the row to the top of the scroll container (pinned row). */
    frozen?: boolean
  }

  withDefaults(defineProps<TableRowProps>(), {
    selected: false,
    frozen: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const group = inject(TableRowGroupInjectionKey, { hoverable: true })
  const fallbackTestId = 'table-row'

  const ROOT_CLASS =
    'flex w-full items-stretch [--table-row-bg:var(--bg-surface)] [--table-row-divider:var(--border-default)] bg-(--table-row-bg) ' +
    'border-b-(length:--border-width-default) border-solid border-(--table-row-divider) transition-colors ' +
    'duration-moderate-01 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[hoverable]:hover:[--table-row-bg:var(--bg-canvas)] ' +
    'data-[state=selected]:[--table-row-bg:var(--bg-selected)] data-[state=selected]:hover:[--table-row-bg:var(--bg-selected)] ' +
    'data-[state=selected]:[--table-row-divider:var(--border-input)] ' +
    'relative data-[frozen]:sticky data-[frozen]:top-0 data-[frozen]:z-10 ' +
    'before:pointer-events-none before:absolute before:inset-x-0 before:-bottom-(--border-width-default) before:z-6 before:h-(--border-width-default) ' +
    "before:bg-(--table-row-divider) before:content-[''] forced-colors:before:hidden"
</script>

<template>
  <tr
    data-slot="table-row"
    v-bind="$attrs"
    :data-testid="$attrs['data-testid'] ?? fallbackTestId"
    :data-state="selected ? 'selected' : 'unselected'"
    :data-selected="selected || null"
    :data-frozen="frozen || null"
    :data-hoverable="group.hoverable || null"
    :aria-selected="selected || undefined"
    :class="ROOT_CLASS"
  >
    <slot />
  </tr>
</template>
