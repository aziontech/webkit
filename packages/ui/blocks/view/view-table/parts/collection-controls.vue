<script setup lang="ts">
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { TABLE_COPY, type TableCopy } from '../lib/table-copy'

  const props = withDefaults(
    defineProps<{
      propertyFilterProps: CollectionPropertyFilterProps
      preferencesProps: CollectionPreferencesProps
      label: string
      loading?: boolean
      disabled?: boolean
      downloadDisabled?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<TableCopy>
    }>(),
    { loading: false, disabled: false, downloadDisabled: false, labels: () => ({}) }
  )

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))
</script>

<template>
  <header class="flex items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow">
      <PropertyFilter
        v-bind="propertyFilterProps"
        :show-clear="loading || propertyFilterProps.totalCount > 0"
        :placeholder="label"
        :aria-label="label"
        :disabled="disabled"
      />
    </div>
    <div class="flex shrink-0 items-center gap-(--spacing-xs)">
      <Tooltip
        :content="copy.refresh"
        class="shrink-0"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :loading="loading"
          :aria-label="copy.refresh"
          @click="(event: MouseEvent) => emit('refresh', event)"
        />
      </Tooltip>
      <Tooltip
        :content="copy.downloadCsv"
        class="shrink-0"
      >
        <IconButton
          icon="az az-download"
          variant="outline"
          size="medium"
          :disabled="downloadDisabled"
          :aria-label="copy.downloadCsv"
          @click="(event: MouseEvent) => emit('download', event)"
        />
      </Tooltip>
      <CollectionPreferences
        v-bind="preferencesProps"
        :title="copy.preferencesTitle"
        :disabled="disabled"
      />
    </div>
  </header>
</template>
