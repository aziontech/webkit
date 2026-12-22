<script setup lang="ts">
  import { computed, inject, provide, useAttrs, useSlots } from 'vue'

  import { countRenderedNodes } from '../../../../utils/rendered-content'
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

  const rowCount = (): number => countRenderedNodes(slots['default']?.() ?? [])
  const stateShown = (count: number): boolean =>
    Boolean(
      state.value &&
      (state.value.loading ||
        state.value.error ||
        state.value.moreRows ||
        state.value.loadingMore ||
        count === 0)
    )

  const ROOT_CLASS =
    'flex w-full flex-col [&>tr:last-child]:border-b-0 [&>tr:last-child]:before:hidden ' +
    '[&>tr:last-child>[data-frozen]]:shadow-none ' +
    '[[data-slot=table-body]+&]:border-t-(length:--border-width-default) ' +
    '[[data-slot=table-body]+&]:border-solid [[data-slot=table-body]+&]:border-(--border-default)'
</script>

<template>
  <tbody
    data-slot="table-body"
    v-bind="$attrs"
    :data-testid="testId"
    :class="ROOT_CLASS"
  >
    <slot />
  </tbody>
  <tbody
    v-if="state"
    class="flex w-full flex-col"
  >
    <tr
      data-slot="table-body-state"
      :hidden="!stateShown(rowCount()) || undefined"
      :data-after-rows="rowCount() > 0 || null"
      class="flex w-full border-(--border-default) data-[after-rows]:border-t-(length:--border-width-default) data-[after-rows]:border-solid"
    >
      <td class="sticky start-0 flex w-full min-w-0">
        <component
          :is="state.component"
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
