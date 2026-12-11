<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import Spinner from '@aziontech/ui/spinner'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted, watch } from 'vue'

  import { ANALYTICS_COPY, type AnalyticsCopy } from './dashboard-analytics.analytics-copy'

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
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AnalyticsCopy>
  }

  const props = withDefaults(defineProps<PeriodHeaderProps>(), {
    refreshable: false,
    refetching: false,
    labels: () => ({})
  })

  const emit = defineEmits<{ refresh: [event: MouseEvent] }>()

  const period = defineModel<string>('period', { required: true })

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(
    () => props.refetching,
    (now) => {
      if (now) announce(copy.value.updating)
    }
  )

  const periodLabel = (value: string) =>
    props.options.find((entry) => entry.value === value)?.label ?? ''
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
        data-testid="period-header__updating"
      >
        <Spinner class="size-4" />
        {{ copy.updating }}
      </span>
      <Select
        :options="options"
        variant="ghost"
        v-model="period"
        size="medium"
        :display-value="periodLabel"
      >
        <Select.Trigger :aria-label="copy.period" />
        <Select.Content />
      </Select>
      <Tooltip
        v-if="refreshable"
        :content="copy.refresh"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :aria-label="copy.refreshMetrics"
          :loading="refetching"
          @click="(event: MouseEvent) => emit('refresh', event)"
        />
      </Tooltip>
    </template>
  </PageHeader>
</template>
