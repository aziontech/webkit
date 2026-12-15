<script setup lang="ts">
  import { computed, ref, useAttrs, useId, watch } from 'vue'

  import type { CollectionPreferencesValue } from '../../../../composables/use-collection/lib/preferences'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import ToggleGroup from '../../../action/toggle-group/toggle-group.vue'
  import Select from '../../../input/select/select.vue'
  import SelectContent from '../../../input/select/select-content/select-content.vue'
  import SelectTrigger from '../../../input/select/select-trigger/select-trigger.vue'
  import Switch from '../../../input/switch/switch.vue'
  import Popover from '../../../overlay/popover/popover.vue'
  import PopoverContent from '../../../overlay/popover/popover-content/popover-content.vue'
  import PopoverTrigger from '../../../overlay/popover/popover-trigger/popover-trigger.vue'
  import Tooltip from '../../../overlay/tooltip/tooltip.vue'

  defineOptions({ name: 'CollectionControlsViewSettings', inheritAttrs: false })

  interface Props {
    /** The saved preferences of the collection: every setting of the panel is read from it. */
    preferences: Required<CollectionPreferencesValue>
    /** Shows the View section (List or Cards); the Appearance and Columns sections then show only in the list view. */
    showView?: boolean
    /** The list is not ready: the trigger is disabled. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { showView: false, disabled: false })

  const emit = defineEmits<{
    'update:preferences': [value: CollectionPreferencesValue]
    reset: [event: MouseEvent]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ collectionControls: en.collectionControls })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'collection-controls-view-settings'
  })

  const uid = useId()
  const open = ref(false)
  const tipOpen = ref(false)
  watch(open, (isOpen) => {
    if (isOpen) tipOpen.value = false
  })

  const label = computed<string>(() => t('collectionControls.viewSettings'))
  const views = computed(() => [
    { value: 'list', label: t('collectionControls.viewList'), icon: 'az az-list' },
    { value: 'cards', label: t('collectionControls.viewCards'), icon: 'az az-layout-grid' }
  ])
  const densities = computed(() => [
    { value: 'comfortable', label: t('collectionControls.densityComfortable') },
    { value: 'compact', label: t('collectionControls.densityCompact') }
  ])

  const listView = computed(() => !props.showView || props.preferences.view === 'list')

  const appearance = computed(() => [
    {
      key: 'columnLines' as const,
      label: t('collectionControls.columnLines'),
      value: props.preferences.columnLines
    },
    {
      key: 'striped' as const,
      label: t('collectionControls.rowStripes'),
      value: props.preferences.striped
    },
    {
      key: 'wrapLines' as const,
      label: t('collectionControls.wrapLines'),
      value: props.preferences.wrapLines
    }
  ])

  const columnSettings = computed(() => [
    {
      key: 'resizableColumns' as const,
      label: t('collectionControls.resizableColumns'),
      value: props.preferences.resizableColumns
    },
    {
      key: 'movableColumns' as const,
      label: t('collectionControls.movableColumns'),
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
    v-bind="$attrs"
    v-model:open="open"
    :data-testid="testId"
    side="bottom"
    align="end"
    :disabled="disabled"
  >
    <PopoverTrigger>
      <Tooltip
        v-model:open="tipOpen"
        :content="label"
        :disabled="open"
        class="shrink-0"
      >
        <IconButton
          icon="az az-sliders-vertical"
          variant="outline"
          size="medium"
          :aria-label="label"
          :disabled="disabled"
        />
      </Tooltip>
    </PopoverTrigger>
    <PopoverContent>
      <div
        class="flex w-(--container-2xs) max-w-full flex-col gap-(--spacing-sm) px-(--spacing-md) pt-(--spacing-xs) pb-(--spacing-md)"
      >
        <section
          v-if="showView"
          class="flex flex-col gap-(--spacing-2xs)"
          :aria-labelledby="`${uid}-view`"
        >
          <p
            :id="`${uid}-view`"
            :class="HEADING_CLASS"
          >
            {{ t('collectionControls.view') }}
          </p>
          <ToggleGroup
            :model-value="preferences.view"
            :options="views"
            :aria-labelledby="`${uid}-view`"
            size="small"
            fluid
            @update:model-value="setView"
          />
        </section>
        <template v-if="listView">
          <div
            v-if="showView"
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
              {{ t('collectionControls.appearance') }}
            </p>
            <div :class="ROW_CLASS">
              <span>{{ t('collectionControls.density') }}</span>
              <div class="w-36 shrink-0">
                <Select
                  :model-value="preferences.density"
                  :options="densities"
                  size="small"
                  :aria-label="t('collectionControls.density')"
                  @update:model-value="setDensity"
                >
                  <SelectTrigger />
                  <SelectContent />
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
              {{ t('collectionControls.columns') }}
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
          :label="t('collectionControls.resetColumns')"
          icon="az az-refresh"
          variant="outline"
          size="medium"
          @click="(event: MouseEvent) => emit('reset', event)"
        />
      </div>
    </PopoverContent>
  </Popover>
</template>
