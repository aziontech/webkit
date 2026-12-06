<script setup lang="ts">
  import DateRangePicker, { type DateRangeValue } from '@aziontech/ui/date-range-picker'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import Spinner from '@aziontech/ui/spinner'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  /** One entry of the Period Select. */
  export interface PeriodOption {
    /** The period key the Select writes. */
    value: string
    /** The label the Select shows. */
    label: string
  }

  export interface PeriodHeaderProps {
    /** The page title. */
    title: string
    /** One sentence on what the page shows. */
    description: string
    /** The periods the Select offers. */
    options: PeriodOption[]
    /** Adds a Refresh button after the Select. */
    refreshable?: boolean
    /** The page is reloading; the Refresh button shows its spinner. */
    refetching?: boolean
    /** Adds Custom range to the Select; choosing it shows a DateRangePicker bound to v-model:range. */
    customRange?: boolean
  }

  const props = withDefaults(defineProps<PeriodHeaderProps>(), {
    refreshable: false,
    refetching: false,
    customRange: false
  })

  const emit = defineEmits<{ refresh: [event: MouseEvent] }>()

  const period = defineModel<string>('period', { required: true })
  const range = defineModel<DateRangeValue | null>('range', { default: null })

  const CUSTOM = 'custom'

  const choices = computed(() =>
    props.customRange ? [...props.options, { value: CUSTOM, label: 'Custom range' }] : props.options
  )

  const periodLabel = (value: string) =>
    choices.value.find((entry) => entry.value === value)?.label ?? ''
</script>

<template>
  <PageHeader
    :title="title"
    :description="description"
  >
    <template #actions>
      <span
        v-if="refetching && !refreshable"
        class="inline-flex items-center gap-(--spacing-2xs) text-body-sm text-(--text-muted)"
        role="status"
        data-testid="period-header__updating"
      >
        <Spinner class="size-4" />
        Updating
      </span>
      <Select
        :options="choices"
        variant="ghost"
        v-model="period"
        size="medium"
        :display-value="periodLabel"
      >
        <Select.Trigger aria-label="Period" />
        <Select.Content />
      </Select>
      <DateRangePicker
        v-if="customRange && period === CUSTOM"
        v-model="range"
        range-selector-mode="absolute-only"
        :show-refresh="false"
        :default-open="range === null"
        aria-label="Custom range"
        data-testid="period-header__range"
      />
      <Tooltip
        v-if="refreshable"
        content="Refresh"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          aria-label="Refresh metrics"
          :loading="refetching"
          @click="(event: MouseEvent) => emit('refresh', event)"
        />
      </Tooltip>
    </template>
  </PageHeader>
</template>
