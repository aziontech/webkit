<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  export interface ResourceVersionsControlOption {
    /** Value toggled by the menu row. */
    value: string
    /** Row label. */
    label: string
  }

  export interface ResourceVersionsControlsProps {
    /** The states the Filter menu offers. */
    states: ResourceVersionsControlOption[]
    /** The columns the Columns menu can hide. */
    columns: ResourceVersionsControlOption[]
    /** The list is reloading. */
    loading: boolean
    /** Download CSV is ready. */
    canExport: boolean
  }

  defineProps<ResourceVersionsControlsProps>()

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    export: [event: MouseEvent]
  }>()

  const search = defineModel<string>('search', { default: '' })
  const shownStates = defineModel<string[]>('shownStates', { default: () => [] })
  const hidden = defineModel<string[]>('hidden', { default: () => [] })

  const filterLabel = computed(() =>
    shownStates.value.length ? `Filter (${shownStates.value.length})` : 'Filter'
  )

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]

  const pickState = (_event: Event, value: string | number) => {
    shownStates.value = toggle(shownStates.value, String(value))
  }
  const pickColumn = (_event: Event, value: string | number) => {
    hidden.value = toggle(hidden.value, String(value))
  }
</script>

<template>
  <header class="flex items-center gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow items-center gap-(--spacing-xs)">
      <div class="flex shrink-0 items-center">
        <DropdownMenu
          side="bottom"
          align="start"
          @select="pickState"
        >
          <DropdownMenu.Trigger>
            <Button
              :label="filterLabel"
              variant="outline"
              size="medium"
              icon="az az-filter"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Group label="Status">
            <DropdownMenu.Item
              v-for="option in states"
              :key="option.value"
              type="checkbox"
              :value="option.value"
              :label="option.label"
              :selected="shownStates.includes(option.value)"
            />
          </DropdownMenu.Group>
        </DropdownMenu>
      </div>
      <div class="flex min-w-36 grow basis-(--container-2xs)">
        <Input
          v-model="search"
          size="medium"
          placeholder="Search versions"
          aria-label="Search versions"
          class="w-full"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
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
          :disabled="!canExport"
          aria-label="Download CSV"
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
            content="Columns"
            class="shrink-0"
          >
            <IconButton
              icon="az az-columns-3"
              variant="outline"
              size="medium"
              aria-label="Columns"
            />
          </Tooltip>
        </DropdownMenu.Trigger>
        <DropdownMenu.Group label="Show columns">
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
