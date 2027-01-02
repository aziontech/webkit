<script setup lang="ts">
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  export interface ResourceVersionsControlOption {
    /** Value toggled by the menu row. */
    value: string
    /** Row label. */
    label: string
  }

  export interface ResourceVersionsControlsProps {
    /** The properties the filter offers. */
    properties: FilteringProperty[]
    /** The columns the Columns menu can hide. */
    columns: ResourceVersionsControlOption[]
    /** The list is reloading. */
    loading: boolean
    /** Download CSV is ready. */
    canExport: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceVersionsControlsProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Refresh was pressed. */
    refresh: [event: MouseEvent]
    /** Download CSV was pressed. */
    export: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const query = defineModel<PropertyFilterQuery>('query', {
    default: () => ({ tokens: [], operation: 'and' })
  })
  const hidden = defineModel<string[]>('hidden', { default: () => [] })

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]

  const pickColumn = (_event: Event, value: string | number) => {
    hidden.value = toggle(hidden.value, String(value))
  }
</script>

<template>
  <header class="flex items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow">
      <PropertyFilter
        v-model:query="query"
        :properties="properties"
        :show-clear="false"
        :placeholder="copy.filterVersions"
        :aria-label="copy.filterVersions"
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
          :disabled="!canExport"
          :aria-label="copy.downloadCsv"
          @click="(event: MouseEvent) => emit('export', event)"
        />
      </Tooltip>
      <DropdownMenu
        side="bottom"
        align="end"
        @select="pickColumn"
      >
        <DropdownMenu.Trigger>
          <Tooltip
            :content="copy.columns"
            class="shrink-0"
          >
            <IconButton
              icon="az az-columns-3"
              variant="outline"
              size="medium"
              :aria-label="copy.columns"
            />
          </Tooltip>
        </DropdownMenu.Trigger>
        <DropdownMenu.Group :label="copy.showColumns">
          <DropdownMenu.Item
            v-for="column in columns"
            :key="column.value"
            type="checkbox"
            :value="column.value"
            :label="column.label"
            :selected="!hidden.includes(column.value)"
          />
        </DropdownMenu.Group>
      </DropdownMenu>
    </div>
  </header>
</template>
