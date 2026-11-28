<script setup lang="ts">
  import Button from '../../../action/button/button.vue'
  import EmptyState from '../../../feedback/empty-state/empty-state.vue'
  import SlotOutlet from '../../table/parts/slot-outlet'
  import { useDataTableContext } from '../composables/use-data-table-context'

  defineOptions({ name: 'DataTableStates' })

  const { view } = useDataTableContext()
  const { testId, slots, hasSlot, t, props, rowTotal, loadStates } = view
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-300 ease-out motion-reduce:transition-none"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
  >
    <div
      v-if="!props.loading && props.error"
      :role="hasSlot('error') ? 'alert' : undefined"
      :data-testid="`${testId}__error`"
      class="sticky start-0 w-full"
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
      class="sticky start-0 w-full"
    >
      <SlotOutlet
        v-if="hasSlot('empty')"
        :slots="slots"
        name="empty"
      />
      <EmptyState
        v-else-if="loadStates.filtered.value"
        key="no-match"
        size="small"
        icon="az az-search"
        :title="t('table.noMatch')"
        :description="t('table.noMatchDescription')"
        :data-testid="`${testId}__no-match`"
      >
        <template #actions>
          <Button
            :label="t('table.clearFilters')"
            variant="secondary"
            size="small"
            :data-testid="`${testId}__clear-filters`"
            @click="loadStates.clearFilters()"
          />
        </template>
      </EmptyState>
      <EmptyState
        v-else
        key="empty"
        size="small"
        icon="az az-table"
        :title="t('table.emptyTitle')"
        :description="t('table.emptyDescription')"
      />
    </div>
  </Transition>
</template>
