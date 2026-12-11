<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionColumnPreference,
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '@aziontech/ui/use-collection'

  import type { ColumnGroup } from './table-view.column-groups'
  import ColumnsMenu from './table-view-columns-menu.vue'
  import ViewSettings from './table-view-view-settings.vue'
  import CardsViewSettings from './view-card-view-settings.vue'

  const props = withDefaults(
    defineProps<{
      propertyFilterProps: CollectionPropertyFilterProps
      preferencesProps: CollectionPreferencesProps
      label: string
      loading?: boolean
      disabled?: boolean
      downloadDisabled?: boolean
      columnGroups?: ColumnGroup[]
      cards?: boolean
    }>(),
    {
      loading: false,
      disabled: false,
      downloadDisabled: false,
      columnGroups: undefined,
      cards: false
    }
  )

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()

  const setColumns = (columns: CollectionColumnPreference[]) =>
    props.preferencesProps['onUpdate:preferences']({ columns })

  const resetColumns = () =>
    props.preferencesProps['onUpdate:preferences']({ columns: undefined, columnWidths: undefined })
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
        content="Refresh"
        class="shrink-0"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :loading="loading"
          aria-label="Refresh"
          @click="(event: MouseEvent) => emit('refresh', event)"
        />
      </Tooltip>
      <Tooltip
        content="Download CSV"
        class="shrink-0"
      >
        <IconButton
          icon="az az-download"
          variant="outline"
          size="medium"
          :disabled="downloadDisabled"
          aria-label="Download CSV"
          @click="(event: MouseEvent) => emit('download', event)"
        />
      </Tooltip>
      <ColumnsMenu
        :columns="preferencesProps.columns"
        :groups="columnGroups"
        :model-value="preferencesProps.preferences.columns"
        :disabled="disabled"
        @update:model-value="setColumns"
      />
      <CardsViewSettings
        v-if="cards"
        :preferences="preferencesProps.preferences"
        :disabled="disabled"
        @update:preferences="preferencesProps['onUpdate:preferences']"
        @reset="resetColumns"
      />
      <ViewSettings
        v-else
        :preferences="preferencesProps.preferences"
        :disabled="disabled"
        @update:preferences="preferencesProps['onUpdate:preferences']"
        @reset="resetColumns"
      />
    </div>
  </header>
</template>
