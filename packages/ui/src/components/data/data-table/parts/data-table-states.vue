<script setup lang="ts">
  import { onMounted } from 'vue'

  import { useListState } from '../../../../composables/use-list-state'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'
  import EmptyState from '../../../feedback/empty-state/empty-state.vue'
  import SlotOutlet from '../../table/parts/slot-outlet'
  import { useDataTableContext } from '../composables/use-data-table-context'
  import DataTableEmpty from '../data-table-empty/data-table-empty.vue'

  defineOptions({ name: 'DataTableStates' })

  const { view, loadMore } = useDataTableContext()
  const { testId, slots, hasSlot, t, props, rowTotal, loadStates } = view

  const { t: say } = useTranslate({ listState: en.listState })

  useListState({
    loading: () => props.loading,
    error: () => props.error,
    count: () => rowTotal.value,
    filtered: () => loadStates.filtered.value,
    loadingMore: () => loadMore.loading.value,
    messages: () => ({
      loading: say('listState.loading'),
      empty: loadStates.spoken.value.empty || t('table.emptyTitle'),
      noMatch: loadStates.spoken.value.noMatch || t('table.noMatch'),
      count: (count: number) => say('listState.count', { count })
    })
  })

  onMounted(() => (loadStates.settled.value = true))
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
  >
    <div
      v-if="!props.loading && props.error"
      :role="hasSlot('error') ? 'alert' : undefined"
      :data-testid="`${testId}__error`"
      class="sticky start-0 flex w-full flex-1 flex-col justify-center"
    >
      <SlotOutlet
        v-if="hasSlot('error')"
        :slots="slots"
        name="error"
        :scope="{ message: props.error }"
      />
      <EmptyState
        v-else
        severity="danger"
        size="small"
        icon="az az-circle-alert"
        :title="t('table.errorTitle')"
        :description="props.error"
      >
        <template
          v-if="loadStates.refreshable()"
          #actions
        >
          <Button
            :label="t('table.retry')"
            variant="secondary"
            size="small"
            icon="az az-refresh"
            :data-testid="`${testId}__retry`"
            @click="loadStates.refresh($event)"
          />
        </template>
      </EmptyState>
    </div>
    <div
      v-else-if="!props.loading && rowTotal === 0"
      :data-testid="`${testId}__empty`"
      class="sticky start-0 flex w-full flex-1 flex-col justify-center"
    >
      <SlotOutlet
        v-if="hasSlot('empty')"
        :slots="slots"
        name="empty"
      />
      <DataTableEmpty v-else />
    </div>
  </Transition>
</template>
