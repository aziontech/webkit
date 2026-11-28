<script setup lang="ts">
  import { computed, inject, provide, useAttrs, useSlots } from 'vue'

  import { countRenderedNodes } from '../../../../utils/rendered-content'
  import ListState from '../../../feedback/list-state/list-state.vue'
  import { TableInjectionKey, TableRowGroupInjectionKey } from '../injection-key'

  defineOptions({
    name: 'TableBody',
    inheritAttrs: false
  })

  provide(TableRowGroupInjectionKey, { hoverable: true })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const slots = useSlots()
  const ctx = inject(TableInjectionKey, null)
  const state = computed(() => ctx?.listState?.value ?? null)

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'table-body'
  )

  const rowCount = (): number => countRenderedNodes(slots.default?.() ?? [])
  const stateShown = (count: number): boolean =>
    Boolean(
      state.value &&
      (state.value.loading ||
        state.value.error ||
        state.value.moreRows ||
        state.value.loadingMore ||
        count === 0)
    )
</script>

<template>
  <tbody
    data-slot="table-body"
    v-bind="$attrs"
    :data-testid="testId"
    class="flex w-full flex-col [&>tr:nth-last-child(1_of_:not([hidden]))]:border-b-0 [&>tr:nth-last-child(1_of_:not([hidden]))]:before:hidden"
  >
    <slot />
    <tr
      v-if="state"
      data-slot="table-body-state"
      :hidden="!stateShown(rowCount()) || undefined"
      class="flex w-full"
    >
      <td class="sticky start-0 flex w-full min-w-0">
        <ListState
          :loading="state.loading"
          :error="state.error"
          :more-rows="state.moreRows"
          :loading-more="state.loadingMore"
          :empty-title="state.emptyTitle"
          :empty-description="state.emptyDescription"
          :no-match="state.noMatch"
          :filtered="state.filtered"
          :count="rowCount()"
          :data-testid="`${testId}__state`"
          @retry="state.retry"
          @load-more="state.loadMore"
        />
      </td>
    </tr>
  </tbody>
</template>
