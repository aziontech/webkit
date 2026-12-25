<script setup lang="ts">
  import { computed, onMounted, useAttrs, watchEffect } from 'vue'

  import { useAnnouncer } from '../../../../composables/use-announcer'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'
  import EmptyState from '../../../feedback/empty-state/empty-state.vue'
  import ListState from '../../../feedback/list-state/list-state.vue'
  import { useDataTableContext } from '../composables/use-data-table-context'

  defineOptions({
    name: 'DataTableEmpty',
    inheritAttrs: false
  })

  export interface DataTableEmptyProps {
    /** Title shown when the table has no rows and no search or filter narrows it. Empty uses the locale catalog. */
    emptyTitle?: string
    /** Supporting line under the empty title. Empty uses the locale catalog while the title does too. */
    emptyDescription?: string
    /** Title shown when a search or filter leaves no rows, above Clear filters. Empty uses the locale catalog. */
    noMatch?: string
  }

  const props = withDefaults(defineProps<DataTableEmptyProps>(), {
    emptyTitle: '',
    emptyDescription: '',
    noMatch: ''
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ table: en.table })
  const { view } = useDataTableContext()
  const { loadStates } = view

  const testId = computed<string>(() => {
    const given = attrs['data-testid']
    return typeof given === 'string' ? given : 'data-table-empty'
  })

  const { announce } = useAnnouncer()
  watchEffect(() => {
    loadStates.spoken.value = { empty: props.emptyTitle, noMatch: props.noMatch }
  })
  onMounted(() => {
    if (!loadStates.settled.value) return
    const filtered = loadStates.filtered.value
    announce(
      filtered ? props.noMatch || t('table.noMatch') : props.emptyTitle || t('table.emptyTitle')
    )
  })

  const emptyDescriptionText = computed<string>(() => {
    if (props.emptyDescription) return props.emptyDescription
    return props.emptyTitle ? '' : t('table.emptyDescription')
  })
</script>

<template>
  <ListState
    v-if="loadStates.filtered.value"
    key="no-match"
    v-bind="$attrs"
    filtered
    :no-match="noMatch || t('table.noMatch')"
    :no-match-description="t('table.noMatchDescription')"
    :data-testid="testId"
  >
    <template #no-match-actions>
      <Button
        :label="t('table.clearFilters')"
        variant="secondary"
        size="small"
        :data-testid="`${testId}__clear-filters`"
        @click="loadStates.clearFilters()"
      />
    </template>
  </ListState>
  <EmptyState
    v-else
    key="empty"
    data-slot="data-table-empty"
    v-bind="$attrs"
    size="small"
    icon="az az-table"
    :title="emptyTitle || t('table.emptyTitle')"
    :description="emptyDescriptionText"
    :data-type="'empty'"
    :data-testid="testId"
  />
</template>
