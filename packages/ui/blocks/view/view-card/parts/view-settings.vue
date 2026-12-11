<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import Popover from '@aziontech/ui/popover'
  import Select from '@aziontech/ui/select'
  import Switch from '@aziontech/ui/switch'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { CollectionPreferencesValue } from '@aziontech/ui/use-collection'
  import { computed, ref, useId, watch } from 'vue'

  export interface ViewSettingsProps {
    /** The saved preferences of the collection: every setting of the panel is read from it. */
    preferences: Required<CollectionPreferencesValue>
    /** The list is not ready: the trigger is disabled. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<ViewSettingsProps>(), { disabled: false })

  const emit = defineEmits<{
    'update:preferences': [value: CollectionPreferencesValue]
    reset: [event: MouseEvent]
  }>()

  const uid = useId()
  const open = ref(false)
  const tipOpen = ref(false)
  watch(open, (isOpen) => {
    if (isOpen) tipOpen.value = false
  })

  const VIEWS = [
    { value: 'list', label: 'List', icon: 'az az-list' },
    { value: 'cards', label: 'Cards', icon: 'az az-layout-grid' }
  ]
  const DENSITIES = [
    { value: 'comfortable', label: 'Comfortable' },
    { value: 'compact', label: 'Compact' }
  ]

  const listView = computed(() => props.preferences.view === 'list')

  const appearance = computed(() => [
    { key: 'columnLines' as const, label: 'Column lines', value: props.preferences.columnLines },
    { key: 'striped' as const, label: 'Row stripes', value: props.preferences.striped },
    { key: 'wrapLines' as const, label: 'Wrap lines', value: props.preferences.wrapLines }
  ])

  const columnSettings = computed(() => [
    {
      key: 'resizableColumns' as const,
      label: 'Resizable columns',
      value: props.preferences.resizableColumns
    },
    {
      key: 'movableColumns' as const,
      label: 'Movable columns',
      value: props.preferences.movableColumns
    }
  ])

  const setView = (value: string | undefined) => {
    if (value === 'list' || value === 'cards') emit('update:preferences', { view: value })
  }

  const setDensity = (value: string | undefined) => {
    emit('update:preferences', { density: value === 'compact' ? 'compact' : 'comfortable' })
  }

  const ROW_CLASS =
    'flex min-h-8 cursor-pointer items-center justify-between gap-(--spacing-md) text-label-sm text-(--text-default) pointer-coarse:min-h-11'
  const HEADING_CLASS = 'flex min-h-8 items-center text-label-sm text-(--text-muted)'
</script>

<template>
  <Popover
    v-model:open="open"
    side="bottom"
    align="end"
    :disabled="disabled"
  >
    <Popover.Trigger>
      <Tooltip
        v-model:open="tipOpen"
        content="View settings"
        :disabled="open"
        class="shrink-0"
      >
        <IconButton
          icon="az az-sliders-vertical"
          variant="outline"
          size="medium"
          aria-label="View settings"
          :disabled="disabled"
        />
      </Tooltip>
    </Popover.Trigger>
    <Popover.Content>
      <div
        class="flex w-(--container-2xs) max-w-full flex-col gap-(--spacing-sm) px-(--spacing-md) pt-(--spacing-xs) pb-(--spacing-md)"
      >
        <section
          class="flex flex-col gap-(--spacing-2xs)"
          :aria-labelledby="`${uid}-view`"
        >
          <p
            :id="`${uid}-view`"
            :class="HEADING_CLASS"
          >
            View
          </p>
          <ToggleGroup
            :model-value="preferences.view"
            :options="VIEWS"
            :aria-labelledby="`${uid}-view`"
            size="small"
            fluid
            @update:model-value="setView"
          />
        </section>
        <template v-if="listView">
          <div
            role="presentation"
            class="border-t border-(--border-default)"
          />
          <section
            class="flex flex-col"
            :aria-labelledby="`${uid}-appearance`"
          >
            <p
              :id="`${uid}-appearance`"
              :class="HEADING_CLASS"
            >
              Appearance
            </p>
            <div :class="ROW_CLASS">
              <span>Density</span>
              <div class="w-36 shrink-0">
                <Select
                  :model-value="preferences.density"
                  :options="DENSITIES"
                  size="small"
                  aria-label="Density"
                  @update:model-value="setDensity"
                >
                  <Select.Trigger />
                  <Select.Content />
                </Select>
              </div>
            </div>
            <label
              v-for="item in appearance"
              :key="item.key"
              :for="`${uid}-${item.key}`"
              :class="ROW_CLASS"
            >
              <span>{{ item.label }}</span>
              <Switch
                :id="`${uid}-${item.key}`"
                :model-value="item.value"
                @update:model-value="
                  (value: boolean) => emit('update:preferences', { [item.key]: value })
                "
              />
            </label>
          </section>
          <div
            role="presentation"
            class="border-t border-(--border-default)"
          />
          <section
            class="flex flex-col"
            :aria-labelledby="`${uid}-columns`"
          >
            <p
              :id="`${uid}-columns`"
              :class="HEADING_CLASS"
            >
              Columns
            </p>
            <label
              v-for="item in columnSettings"
              :key="item.key"
              :for="`${uid}-${item.key}`"
              :class="ROW_CLASS"
            >
              <span>{{ item.label }}</span>
              <Switch
                :id="`${uid}-${item.key}`"
                :model-value="item.value"
                @update:model-value="
                  (value: boolean) => emit('update:preferences', { [item.key]: value })
                "
              />
            </label>
          </section>
        </template>
        <Button
          label="Reset Columns"
          icon="az az-refresh"
          variant="outline"
          size="medium"
          @click="(event: MouseEvent) => emit('reset', event)"
        />
      </div>
    </Popover.Content>
  </Popover>
</template>
